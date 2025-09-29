from django.contrib.auth import login, logout, get_user_model
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import viewsets, permissions, status, views
from rest_framework.response import Response
from .serializers import (
    UserSerializer, LoginSerializer, UserManagementSerializer, 
    UserCreateSerializer, ProfileUpdateSerializer, PasswordChangeSerializer,
    RegisterSerializer
)
from rest_framework.parsers import MultiPartParser, FormParser

User = get_user_model()

class IsAdminUser(permissions.BasePermission):
    """Custom permission to only allow admin users (is_staff=True) to access a view."""
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_staff

class UserViewSet(viewsets.ModelViewSet):
    """API endpoint that allows users to be viewed or edited by an admin."""
    queryset = User.objects.all().order_by('-date_joined')
    permission_classes = [IsAdminUser]

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return UserManagementSerializer

# **NEW**: View for handling user profile updates.
class ProfileView(views.APIView):
    """
    Handles retrieving and updating the authenticated user's profile.
    """
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser] # To handle file uploads

    def get(self, request, *args, **kwargs):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request, *args, **kwargs):
        serializer = ProfileUpdateSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserSerializer(request.user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# **NEW**: View for handling password changes.
class PasswordChangeView(views.APIView):
    """
    Handles password changes for the authenticated user.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = PasswordChangeSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response({"detail": "Password updated successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(views.APIView):
    """User login view."""
    permission_classes = (permissions.AllowAny,)

    def post(self, request, format=None):
        serializer = LoginSerializer(data=self.request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data
        login(request, user)
        return Response(UserSerializer(user).data, status=status.HTTP_200_OK)

class LogoutView(views.APIView):
    """User logout view."""
    def post(self, request, format=None):
        logout(request)
        return Response({"detail": "Successfully logged out."}, status=status.HTTP_200_OK)

@method_decorator(ensure_csrf_cookie, name='dispatch')
class AuthCheckView(views.APIView):
    """Checks if a user is authenticated."""
    permission_classes = (permissions.AllowAny,)

    def get(self, request, *args, **kwargs):
        if request.user.is_authenticated:
            return Response(UserSerializer(request.user).data)
        return Response({'authenticated': False}, status=status.HTTP_200_OK)

class RegisterView(views.APIView):
    """Public user registration view."""
    permission_classes = (permissions.AllowAny,)

    def post(self, request, format=None):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            login(request, user)
            return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
