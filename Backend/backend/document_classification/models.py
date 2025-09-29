from django.db import models
from django.core.validators import FileExtensionValidator
import uuid
import os

def upload_to(instance, filename):
    """Generate a unique upload path for document files."""
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4().hex}.{ext}"
    return os.path.join('documents', filename)

class Document(models.Model):
    """
    Represents a single document in the system, including its file,
    classification, visibility status, and AI-generated summary.
    """
    CATEGORY_CHOICES = [
        ('finance', 'Finance'),
        ('hr', 'HR'),
        ('contracts', 'Contracts'),
        ('legal', 'Legal'),
        ('technical_reports', 'Technical Reports'),
        ('invoices', 'Invoices'),
        ('uncategorized', 'Uncategorized'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    confidence_score = models.FloatField(default=0.0, help_text="Confidence score of classification")
    file = models.FileField(
        upload_to=upload_to,
        validators=[FileExtensionValidator(allowed_extensions=['pdf', 'txt', 'docx', 'doc'])]
    )
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='uncategorized')
    upload_date = models.DateTimeField(auto_now_add=True)
    is_visible = models.BooleanField(default=False)
    summary = models.TextField(blank=True, null=True, help_text="AI-generated summary of the document.")
    
    class Meta:
        ordering = ['-upload_date']
        
    def __str__(self):
        return self.title
    
    @property
    def file_size_mb(self):
        """Returns the file size in megabytes, rounded to two decimal places."""
        if self.file and hasattr(self.file, 'size'):
             return round(self.file.size / (1024 * 1024), 2)
        return 0