from rest_framework import serializers
from django.contrib.auth import get_user_model, authenticate
from django.utils.crypto import get_random_string
from decouple import config
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    """Serializer for general user data, now includes the avatar URL."""
    avatar = serializers.ImageField(read_only=True)
    
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'role', 'must_change_password', 'is_staff', 'avatar')
        read_only_fields = ('is_staff', 'role', 'username', 'email')

# **NEW**: Serializer for users to update their own profile.
class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'avatar']

# **NEW**: Serializer for users to change their password.
class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(required=True, write_only=True)
    new_password = serializers.CharField(required=True, write_only=True, min_length=8)

    def validate_current_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is not correct.")
        return value
        
    def save(self, **kwargs):
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        # A password change should clear the "must change" flag.
        user.must_change_password = False
        user.save()
        return user

class UserManagementSerializer(serializers.ModelSerializer):
    """Serializer for admin to update user details."""
    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'role', 'is_active')

class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for admin to create a new user and send email via SendGrid."""
    class Meta:
        model = User
        fields = ('email', 'first_name', 'last_name', 'role')

    def create(self, validated_data):
        username = validated_data['email']
        allowed_chars = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
        temporary_password = get_random_string(12, allowed_chars=allowed_chars)

        user = User.objects.create_user(
            username=username,
            password=temporary_password,
            must_change_password=True,
            **validated_data
        )

        message = Mail(
            from_email=config('SENDER_EMAIL'),
            to_emails=user.email,
            subject='Your New Account Credentials for Doc Classifier',
            plain_text_content=(
                f'Welcome to the team!\n\n'
                f'Your username is: {user.username}\n'
                f'Your temporary password is: {temporary_password}\n\n'
                'Please log in and change your password at your earliest convenience.'
            )
        )
        try:
            sg = SendGridAPIClient(config('SENDGRID_API_KEY'))
            sg.send(message)
        except Exception as e:
            raise serializers.ValidationError(f"Failed to send email via SendGrid: {str(e)}")

        return user

class LoginSerializer(serializers.Serializer):
    """Serializer for user login."""
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

    def validate(self, data):
        user = authenticate(**data)
        if user and user.is_active:
            return user
        raise serializers.ValidationError("Incorrect Credentials")

class RegisterSerializer(serializers.ModelSerializer):
    """Public registration serializer."""
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ("username", "email", "password", "first_name", "last_name", "role")

    def validate_role(self, value):
        if not value:
            return value
        # Restrict selecting admin via public registration
        allowed = [choice[0] for choice in getattr(User, 'ROLE_CHOICES', [])]
        if value not in allowed or value == 'admin':
            raise serializers.ValidationError("Invalid role.")
        return value

    def create(self, validated_data):
        role = validated_data.pop('role', None)
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email"),
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
        )
        if role:
            user.role = role
            user.save(update_fields=["role"])
        return user