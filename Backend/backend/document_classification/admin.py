from django.contrib import admin
from .models import Document

@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = [
        'title', 
        'category', 
        'upload_date',
        'is_visible',
        'file_size_mb'
    ]
    list_filter = [
        'category', 
        'upload_date',
        'is_visible'
    ]
    search_fields = ['title']
    readonly_fields = [
        'id', 
        'upload_date',
        'file_size_mb',
        'summary'
    ]
    ordering = ['-upload_date']
    fieldsets = (
        ('Document Details', {
            'fields': ('title', 'file', 'category', 'is_visible')
        }),
        ('Generated Content', {
            'fields': ('summary',),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('id', 'upload_date', 'file_size_mb'),
            'classes': ('collapse',)
        }),
    )