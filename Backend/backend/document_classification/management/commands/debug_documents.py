# Create this file: document_classification/management/commands/debug_documents.py

import os
from django.core.management.base import BaseCommand
from django.conf import settings
from decouple import config
import google.generativeai as genai
from document_classification.models import Document
from document_classification.services import TextExtractor, Summarizer, DocumentProcessor

class Command(BaseCommand):
    help = 'Debug document processing and summarization'

    def add_arguments(self, parser):
        parser.add_argument(
            '--test-api',
            action='store_true',
            help='Test Gemini API connection',
        )
        parser.add_argument(
            '--process-all',
            action='store_true',
            help='Process all documents without summaries',
        )
        parser.add_argument(
            '--document-id',
            type=str,
            help='Process specific document by ID',
        )
        parser.add_argument(
            '--test-extraction',
            action='store_true',
            help='Test text extraction on recent documents',
        )

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('=== Document Processing Debug Tool ===\n'))

        if options['test_api']:
            self.test_api_connection()

        if options['test_extraction']:
            self.test_text_extraction()

        if options['document_id']:
            self.process_single_document(options['document_id'])

        if options['process_all']:
            self.process_all_documents()

    def test_api_connection(self):
        """Test if Gemini API is working"""
        self.stdout.write("Testing Gemini API connection...")
        
        api_key = config('GEMINI_API_KEY', default=None)
        
        if not api_key:
            self.stdout.write(
                self.style.ERROR("❌ GEMINI_API_KEY not found in environment variables")
            )
            return False

        try:
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel('gemini-pro')
            
            test_text = "This is a test document about machine learning and artificial intelligence technologies."
            response = model.generate_content(f"Summarize this text: {test_text}")
            
            if response and response.text:
                self.stdout.write(
                    self.style.SUCCESS("✅ Gemini API is working!")
                )
                self.stdout.write(f"Sample response: {response.text[:100]}...")
                return True
            else:
                self.stdout.write(
                    self.style.ERROR("❌ Gemini API returned empty response")
                )
                return False
                
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"❌ Gemini API error: {e}")
            )
            return False

    def test_text_extraction(self):
        """Test text extraction on recent documents"""
        self.stdout.write("Testing text extraction on recent documents...")
        
        documents = Document.objects.all().order_by('-upload_date')[:5]
        
        if not documents:
            self.stdout.write(
                self.style.WARNING("No documents found to test")
            )
            return

        for doc in documents:
            self.stdout.write(f"\n--- Testing: {doc.title} ---")
            
            if not doc.file:
                self.stdout.write(
                    self.style.ERROR("No file attached to this document")
                )
                continue

            try:
                # Check if file exists
                file_path = doc.file.path
                if not os.path.exists(file_path):
                    self.stdout.write(
                        self.style.ERROR(f"File not found: {file_path}")
                    )
                    continue

                # Test text extraction
                text = TextExtractor.extract_text(doc.file)
                
                if text:
                    self.stdout.write(
                        self.style.SUCCESS(f"✅ Extracted {len(text)} characters")
                    )
                    self.stdout.write(f"First 200 chars: {text[:200]}...")
                else:
                    self.stdout.write(
                        self.style.WARNING("⚠️ No text extracted")
                    )
                    
            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f"❌ Error: {e}")
                )

    def process_single_document(self, doc_id):
        """Process a single document by ID"""
        self.stdout.write(f"Processing document: {doc_id}")
        
        try:
            document = Document.objects.get(id=doc_id)
            self.stdout.write(f"Found document: {document.title}")
            
            # Process the document
            DocumentProcessor.process_and_summarize(document)
            
            # Refresh from database
            document.refresh_from_db()
            
            self.stdout.write(
                self.style.SUCCESS("✅ Document processed successfully!")
            )
            self.stdout.write(f"Summary: {document.summary[:200]}...")
            
        except Document.DoesNotExist:
            self.stdout.write(
                self.style.ERROR(f"❌ Document with ID {doc_id} not found")
            )
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"❌ Error processing document: {e}")
            )

    def process_all_documents(self):
        """Process all documents that don't have summaries"""
        self.stdout.write("Processing all documents without summaries...")
        
        documents = Document.objects.filter(
            models.Q(summary__isnull=True) | 
            models.Q(summary='') |
            models.Q(summary='Processing... Summary will be available shortly.')
        )
        
        if not documents:
            self.stdout.write(
                self.style.SUCCESS("All documents already have summaries!")
            )
            return

        self.stdout.write(f"Found {documents.count()} documents to process")
        
        for i, doc in enumerate(documents, 1):
            self.stdout.write(f"\nProcessing {i}/{documents.count()}: {doc.title}")
            
            try:
                DocumentProcessor.process_and_summarize(doc)
                doc.refresh_from_db()
                
                self.stdout.write(
                    self.style.SUCCESS(f"✅ Processed: {doc.title}")
                )
                
            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f"❌ Failed to process {doc.title}: {e}")
                )

    def check_environment(self):
        """Check environment configuration"""
        self.stdout.write("Checking environment configuration...")
        
        # Check media directory
        media_root = settings.MEDIA_ROOT
        if os.path.exists(media_root):
            self.stdout.write(
                self.style.SUCCESS(f"✅ Media directory exists: {media_root}")
            )
        else:
            self.stdout.write(
                self.style.ERROR(f"❌ Media directory missing: {media_root}")
            )
            
        # Check logs directory
        logs_dir = os.path.join(settings.BASE_DIR, 'logs')
        if not os.path.exists(logs_dir):
            os.makedirs(logs_dir)
            self.stdout.write(
                self.style.SUCCESS(f"✅ Created logs directory: {logs_dir}")
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(f"✅ Logs directory exists: {logs_dir}")
            )