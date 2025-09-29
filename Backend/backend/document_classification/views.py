from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.db import models
from django.conf import settings
from django.http import FileResponse, Http404
from decouple import config
import os
import google.generativeai as genai
import logging

from .models import Document
from .serializers import (
    DocumentSerializer,
    DocumentUploadSerializer,
    DocumentListSerializer
)
from .services import EnhancedDocumentProcessor, TextExtractor

logger = logging.getLogger(__name__)


# -----------------------
# Document CRUD
# -----------------------

class DocumentListView(generics.ListAPIView):
    serializer_class = DocumentListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Document.objects.all()

        if not user.is_staff:
            if hasattr(user, 'role') and user.role:
                queryset = queryset.filter(category=user.role, is_visible=True)
            else:
                return Document.objects.none()

        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                models.Q(title__icontains=search) |
                models.Q(category__icontains=search) |
                models.Q(summary__icontains=search)
            )

        category = self.request.query_params.get('category')
        if category:
            if category.lower() == 'uncategorized':
                queryset = queryset.filter(
                    models.Q(category__iexact='uncategorized') |
                    models.Q(category__isnull=True) |
                    models.Q(category='')
                )
            else:
                queryset = queryset.filter(category=category)

        hide_uncategorized = self.request.query_params.get(
            'hide_uncategorized', 'false'
        ).lower() == 'true'
        if hide_uncategorized:
            queryset = queryset.exclude(
                models.Q(category__iexact='uncategorized') |
                models.Q(category__isnull=True) |
                models.Q(category='')
            )

        return queryset.order_by('-upload_date')


class DocumentUploadView(generics.CreateAPIView):
    serializer_class = DocumentUploadSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [MultiPartParser, FormParser]

    def create(self, request, *args, **kwargs):
        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            document = serializer.save()
            logger.info(f"Document uploaded: {document.id} - {document.title}")

            processing_success = False
            try:
                EnhancedDocumentProcessor.process_classify_and_summarize(document)
                processing_success = True
                logger.info(f"Processed: {document.id} - {document.category}")
            except Exception as e:
                logger.error(f"Error processing {document.id}: {e}")
                document.summary = "Processing failed. Please try reprocessing."
                document.category = "uncategorized"
                document.confidence_score = 0.0
                document.save(update_fields=['summary', 'category'])

            document.refresh_from_db()
            response_serializer = DocumentSerializer(document)
            response_data = response_serializer.data
            response_data['processing_success'] = processing_success
            return Response(response_data, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error(f"Upload error: {e}")
            return Response({'error': 'Failed to upload document'}, status=500)


class DocumentDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Document.objects.all()
    serializer_class = DocumentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff:
            return Document.objects.all()
        if hasattr(user, 'role') and user.role:
            return Document.objects.filter(category=user.role, is_visible=True)
        return Document.objects.none()


# -----------------------
# Extra Actions
# -----------------------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def summarize_document(request, pk):
    """Return the summary for a document."""
    try:
        doc = Document.objects.get(pk=pk)
        summary = doc.summary or "No summary available."
        # Safety cleanup and cap to avoid returning excessively long content
        if isinstance(summary, str):
            summary = TextExtractor._clean_text(summary)
            if len(summary) > 1200:
                summary = summary[:1200].rsplit(' ', 1)[0] + '...'
        return Response({"summary": summary})
    except Document.DoesNotExist:
        return Response({"error": "Document not found"}, status=404)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def download_document(request, pk):
    """Download the file for a document."""
    try:
        doc = Document.objects.get(pk=pk)
        if not doc.file:
            return Response({"error": "No file attached"}, status=404)
        return FileResponse(doc.file.open("rb"), as_attachment=True, filename=doc.title)
    except Document.DoesNotExist:
        raise Http404


# -----------------------
# Debug & Reprocess
# -----------------------

@api_view(['GET'])
@permission_classes([IsAdminUser])
def debug_status(request):
    """Debug endpoint to check system status"""
    category_counts = dict(
        Document.objects.values('category')
        .annotate(count=models.Count('id'))
        .values_list('category', 'count')
    )

    uncategorized_exact = Document.objects.filter(category__iexact='uncategorized').count()
    null_category = Document.objects.filter(category__isnull=True).count()
    empty_category = Document.objects.filter(category='').count()

    status_info = {
        'media_directory_exists': os.path.exists(settings.MEDIA_ROOT),
        'media_directory_path': settings.MEDIA_ROOT,
        'gemini_api_key_configured': bool(config('GEMINI_API_KEY', default=None)),
        'total_documents': Document.objects.count(),
        'documents_with_summaries': Document.objects.exclude(
            models.Q(summary__isnull=True) |
            models.Q(summary='') |
            models.Q(summary='Processing... Summary will be available shortly.') |
            models.Q(summary='Processing failed. Please try reprocessing.')
        ).count(),
        'documents_by_category': category_counts,
        'uncategorized_breakdown': {
            'uncategorized_exact': uncategorized_exact,
            'null_category': null_category,
            'empty_category': empty_category,
            'total_uncategorized': uncategorized_exact + null_category + empty_category
        },
        'processing_failures': Document.objects.filter(
            summary='Processing failed. Please try reprocessing.'
        ).count()
    }

    try:
        api_key = config('GEMINI_API_KEY', default=None)
        if api_key:
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel('gemini-pro')
            response = model.generate_content("Test message")
            status_info['gemini_api_working'] = bool(response and response.text)
        else:
            status_info['gemini_api_working'] = False
    except Exception as e:
        status_info['gemini_api_working'] = False
        status_info['gemini_api_error'] = str(e)

    return Response(status_info)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def reprocess_document(request, pk):
    """Manually reprocess a single document"""
    try:
        document = Document.objects.get(pk=pk)
        original_category = document.category
        document.summary = "Processing... Summary will be available shortly."
        document.category = "uncategorized"
        document.save(update_fields=['summary', 'category'])

        EnhancedDocumentProcessor.process_classify_and_summarize(document)
        document.refresh_from_db()

        return Response({
            'success': True,
            'message': f'Document "{document.title}" processed successfully',
            'original_category': original_category,
            'new_category': document.category,
            'summary_length': len(document.summary) if document.summary else 0
        })
    except Document.DoesNotExist:
        return Response({'success': False, 'error': 'Document not found'}, status=404)
    except Exception as e:
        logger.error(f"Error reprocessing {pk}: {e}")
        try:
            document = Document.objects.get(pk=pk)
            document.summary = "Processing failed. Please try reprocessing."
            document.category = "uncategorized"
            document.save(update_fields=['summary', 'category'])
        except:
            pass
        return Response({'success': False, 'error': str(e)}, status=500)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def reprocess_uncategorized(request):
    """Reprocess only uncategorized documents"""
    try:
        uncategorized_docs = Document.objects.filter(
            models.Q(category__iexact='uncategorized') |
            models.Q(category__isnull=True) |
            models.Q(category='') |
            models.Q(summary='Processing failed. Please try reprocessing.')
        )
        processed_count, failed_count, results = 0, 0, []

        for document in uncategorized_docs:
            try:
                original_category = document.category
                EnhancedDocumentProcessor.process_classify_and_summarize(document)
                document.refresh_from_db()
                processed_count += 1
                results.append({
                    'id': document.id,
                    'title': document.title,
                    'original_category': original_category,
                    'new_category': document.category,
                    'success': True
                })
            except Exception as e:
                failed_count += 1
                results.append({
                    'id': document.id,
                    'title': document.title,
                    'success': False,
                    'error': str(e)
                })

        return Response({
            'success': True,
            'message': f'Processed {processed_count}, {failed_count} failed',
            'processed_count': processed_count,
            'failed_count': failed_count,
            'total_found': uncategorized_docs.count(),
            'results': results
        })
    except Exception as e:
        return Response({'success': False, 'error': str(e)}, status=500)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def reprocess_all_documents(request):
    """Reprocess all documents"""
    try:
        documents = Document.objects.all()
        processed_count, failed_count, results = 0, 0, []

        for document in documents:
            try:
                original_category = document.category
                EnhancedDocumentProcessor.process_classify_and_summarize(document)
                document.refresh_from_db()
                processed_count += 1
                results.append({
                    'id': document.id,
                    'title': document.title,
                    'original_category': original_category,
                    'new_category': document.category,
                    'success': True
                })
            except Exception as e:
                failed_count += 1
                results.append({
                    'id': document.id,
                    'title': document.title,
                    'success': False,
                    'error': str(e)
                })

        return Response({
            'success': True,
            'message': f'Processed {processed_count}, {failed_count} failed',
            'processed_count': processed_count,
            'failed_count': failed_count,
            'total_documents': documents.count(),
            'results': results[:10]
        })
    except Exception as e:
        return Response({'success': False, 'error': str(e)}, status=500)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def category_stats(request):
    """Get detailed category statistics"""
    try:
        categories = Document.objects.values('category').annotate(
            count=models.Count('id'),
            with_summaries=models.Count(
                'id',
                filter=models.Q(
                    ~models.Q(summary__isnull=True) &
                    ~models.Q(summary='') &
                    ~models.Q(summary='Processing... Summary will be available shortly.') &
                    ~models.Q(summary='Processing failed. Please try reprocessing.')
                )
            )
        ).order_by('-count')

        return Response({
            'total_documents': Document.objects.count(),
            'categories': list(categories),
            'uncategorized_count': Document.objects.filter(
                models.Q(category__iexact='uncategorized') |
                models.Q(category__isnull=True) |
                models.Q(category='')
            ).count()
        })
    except Exception as e:
        return Response({'error': str(e)}, status=500)
