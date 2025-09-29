# document_classification/urls.py
from django.urls import path
from . import views

app_name = 'document_classification'

urlpatterns = [
    # Document CRUD
    path('documents/', views.DocumentListView.as_view(), name='document-list'),
    path('documents/upload/', views.DocumentUploadView.as_view(), name='document-upload'),
    path('documents/<uuid:pk>/', views.DocumentDetailView.as_view(), name='document-detail'),

    # Extra actions
    path('documents/<uuid:pk>/summarize/', views.summarize_document, name='document-summarize'),
    path('documents/<uuid:pk>/download/', views.download_document, name='document-download'),

    # Debug & reprocess endpoints
    path('debug/status/', views.debug_status, name='debug-status'),
    path('debug/reprocess/<uuid:pk>/', views.reprocess_document, name='reprocess-document'),
    path('debug/reprocess_uncategorized/', views.reprocess_uncategorized, name='reprocess-uncategorized'),
    path('debug/reprocess_all/', views.reprocess_all_documents, name='reprocess-all'),
    path('debug/category_stats/', views.category_stats, name='category-stats'),
]


