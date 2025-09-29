from django.db import models
from django.contrib.auth.models import AbstractUser
import uuid
import os

def avatar_upload_to(instance, filename):
    """Generate upload path for user avatars"""
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4().hex}.{ext}"
    return os.path.join('avatars', filename)

class CustomUser(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('finance', 'Finance'),
        ('hr', 'HR'),
        ('contracts', 'Contracts'),
        ('legal', 'Legal'),
        ('technical_reports', 'Technical Reports'),
        ('invoices', 'Invoices'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='hr')
    must_change_password = models.BooleanField(default=True)
    avatar = models.ImageField(upload_to=avatar_upload_to, null=True, blank=True)

    def __str__(self):
        return self.email