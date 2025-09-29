from rest_framework import serializers
from .models import Document

class DocumentSerializer(serializers.ModelSerializer):
    file_size_mb = serializers.ReadOnlyField()
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    
    class Meta:
        model = Document
        fields = [
            'id', 'title', 'file', 'category', 'category_display',
            'upload_date', 'file_size_mb', 'is_visible', 'summary',
            'confidence_score'   # 👈 NEW
        ]

class DocumentUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ['file', 'title']

class DocumentListSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    file_size_mb = serializers.ReadOnlyField()
    
    class Meta:
        model = Document
        fields = [
            'id', 'title', 'category', 'category_display',
            'upload_date', 'file_size_mb', 'file', 'is_visible', 'summary',
            'confidence_score'   # 👈 NEW
        ]
