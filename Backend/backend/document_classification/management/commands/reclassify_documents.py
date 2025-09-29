# document_classification/management/commands/reclassify_documents.py
# Create the directory structure: document_classification/management/ and document_classification/management/commands/

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from document_classification.models import Document
from document_classification.services import EnhancedDocumentProcessor
import logging

logger = logging.getLogger(__name__)

class Command(BaseCommand):
    help = 'Reclassify all documents or specific documents by ID'

    def add_arguments(self, parser):
        parser.add_argument(
            '--document-id',
            type=str,
            help='Reclassify a specific document by ID',
        )
        parser.add_argument(
            '--all',
            action='store_true',
            help='Reclassify all documents',
        )
        parser.add_argument(
            '--uncategorized-only',
            action='store_true',
            help='Only reclassify documents that are currently uncategorized',
        )
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be changed without making actual changes',
        )

    def handle(self, *args, **options):
        if not any([options['document_id'], options['all'], options['uncategorized_only']]):
            raise CommandError('You must specify either --document-id, --all, or --uncategorized-only')

        # Build queryset
        if options['document_id']:
            try:
                queryset = Document.objects.filter(id=options['document_id'])
                if not queryset.exists():
                    raise CommandError(f'Document with ID {options["document_id"]} does not exist')
            except ValueError:
                raise CommandError(f'Invalid document ID format: {options["document_id"]}')
        elif options['uncategorized_only']:
            queryset = Document.objects.filter(category='uncategorized')
        else:  # --all
            queryset = Document.objects.all()

        total_docs = queryset.count()
        
        if total_docs == 0:
            self.stdout.write(
                self.style.WARNING('No documents found matching the criteria.')
            )
            return

        self.stdout.write(
            self.style.SUCCESS(f'Found {total_docs} document(s) to process.')
        )

        if options['dry_run']:
            self.stdout.write(
                self.style.WARNING('DRY RUN MODE - No changes will be made')
            )

        processed = 0
        successful = 0
        failed = 0
        reclassified = 0

        for document in queryset:
            processed += 1
            old_category = document.category
            
            self.stdout.write(f'\nProcessing ({processed}/{total_docs}): {document.title}')
            self.stdout.write(f'  Current category: {old_category}')
            
            if not options['dry_run']:
                try:
                    with transaction.atomic():
                        EnhancedDocumentProcessor.process_classify_and_summarize(document)
                        document.refresh_from_db()
                        
                        new_category = document.category
                        
                        if old_category != new_category:
                            reclassified += 1
                            self.stdout.write(
                                self.style.SUCCESS(f'  ✓ Reclassified: {old_category} → {new_category}')
                            )
                        else:
                            self.stdout.write(f'  → Category unchanged: {new_category}')
                        
                        # Show summary preview
                        summary_preview = document.summary[:100] + '...' if len(document.summary) > 100 else document.summary
                        self.stdout.write(f'  Summary: {summary_preview}')
                        
                        successful += 1
                        
                except Exception as e:
                    failed += 1
                    self.stdout.write(
                        self.style.ERROR(f'  ✗ Failed to process: {str(e)}')
                    )
                    logger.error(f'Failed to process document {document.id}: {e}')
            else:
                # Dry run - just show what would happen
                from document_classification.services import DocumentClassifier, TextExtractor
                
                try:
                    text = TextExtractor.extract_text(document.file)
                    if text:
                        classifier = DocumentClassifier()
                        filename = document.file.name if hasattr(document.file, 'name') else document.title
                        predicted_category, confidence = classifier.classify_document(text, filename)
                        
                        if old_category != predicted_category:
                            self.stdout.write(
                                self.style.WARNING(f'  Would reclassify: {old_category} → {predicted_category} (confidence: {confidence:.2f})')
                            )
                            reclassified += 1
                        else:
                            self.stdout.write(f'  Would keep: {old_category} (confidence: {confidence:.2f})')
                    else:
                        self.stdout.write(
                            self.style.ERROR('  Could not extract text for classification')
                        )
                except Exception as e:
                    self.stdout.write(
                        self.style.ERROR(f'  Error during dry run: {str(e)}')
                    )

        # Summary
        self.stdout.write('\n' + '='*50)
        self.stdout.write(f'Processing {"simulation " if options["dry_run"] else ""}complete!')
        self.stdout.write(f'Total processed: {processed}')
        
        if not options['dry_run']:
            self.stdout.write(
                self.style.SUCCESS(f'Successful: {successful}')
            )
            if failed > 0:
                self.stdout.write(
                    self.style.ERROR(f'Failed: {failed}')
                )
        
        if reclassified > 0:
            self.stdout.write(
                self.style.SUCCESS(f'Documents {"that would be " if options["dry_run"] else ""}reclassified: {reclassified}')
            )
        else:
            self.stdout.write('No documents required reclassification.')