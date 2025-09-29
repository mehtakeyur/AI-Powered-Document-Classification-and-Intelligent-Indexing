from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, LoginView, LogoutView, AuthCheckView, 
    ProfileView, PasswordChangeView, RegisterView
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('register/', RegisterView.as_view(), name='register'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('check/', AuthCheckView.as_view(), name='check_auth'),
    
    # **NEW**: URLs for profile management and password change.
    path('profile/', ProfileView.as_view(), name='user-profile'),
    path('profile/change-password/', PasswordChangeView.as_view(), name='change-password'),
    
    path('', include(router.urls)), # Includes admin user management URLs
]