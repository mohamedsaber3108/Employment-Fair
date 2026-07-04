"""
Serializers for Authentication and User Management
"""
from rest_framework import serializers
from django.contrib.auth import get_user_model, authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """
    Basic user serializer for reading user data.
    """
    full_name = serializers.CharField(source='get_full_name', read_only=True)
    
    class Meta:
        model = User
        fields = [
            'uuid', 'email', 'first_name', 'last_name', 'full_name',
            'role', 'avatar', 'status', 'created_at'
        ]
        read_only_fields = ['uuid', 'created_at', 'status']


class UserDetailSerializer(serializers.ModelSerializer):
    """
    Detailed user serializer with additional profile information.
    """
    full_name = serializers.CharField(source='get_full_name', read_only=True)
    
    class Meta:
        model = User
        fields = [
            'uuid', 'email', 'first_name', 'last_name', 'full_name',
            'role', 'avatar', 'status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['uuid', 'created_at', 'updated_at', 'status']


class RegisterSerializer(serializers.ModelSerializer):
    """
    User registration serializer.
    Handles user creation with password validation.
    """
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'}
    )
    
    class Meta:
        model = User
        fields = [
            'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'role'
        ]
    
    def validate_email(self, value):
        """Validate email is unique."""
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()
    
    def validate(self, attrs):
        """Validate passwords match and role is valid."""
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({
                "password": "Passwords don't match."
            })
        
        # Validate role - only candidate and employer can self-register
        valid_roles = ['candidate', 'employer']
        role = attrs.get('role', 'candidate')
        if role not in valid_roles:
            raise serializers.ValidationError({
                "role": f"Role must be one of: {', '.join(valid_roles)}. "
                        "Organizer and Owner accounts are created by administrators."
            })
        
        return attrs
    
    def create(self, validated_data):
        """Create a new user."""
        validated_data.pop('password_confirm')
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=validated_data.get('role', 'candidate'),
            username=validated_data['email']  # Use email as username
        )
        return user


class LoginSerializer(serializers.Serializer):
    """
    User login serializer.
    Validates credentials and returns user with tokens.
    """
    email = serializers.EmailField(required=True)
    password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        """Validate credentials and check user status."""
        email = attrs.get('email')
        password = attrs.get('password')
        
        # Authenticate user
        user = authenticate(
            username=email,
            password=password
        )
        
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        
        if user.is_deleted:
            raise serializers.ValidationError("This account has been deleted.")
        
        if user.status != 'active':
            raise serializers.ValidationError(
                "This account is not active. Please contact support."
            )
        
        attrs['user'] = user
        return attrs


class TokenSerializer(serializers.Serializer):
    """
    Serializer for token response.
    """
    access = serializers.CharField()
    refresh = serializers.CharField()


class AuthResponseSerializer(serializers.Serializer):
    """
    Serializer for authentication response.
    """
    user = UserSerializer()
    tokens = TokenSerializer()


class ChangePasswordSerializer(serializers.Serializer):
    """
    Serializer for password change.
    """
    current_password = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    new_password = serializers.CharField(
        required=True,
        write_only=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    new_password_confirm = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    
    def validate_current_password(self, value):
        """Validate current password is correct."""
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value
    
    def validate(self, attrs):
        """Validate new passwords match."""
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({
                "new_password": "Passwords don't match."
            })
        
        # Check new password is different from current
        user = self.context['request'].user
        if user.check_password(attrs['new_password']):
            raise serializers.ValidationError({
                "new_password": "New password must be different from current password."
            })
        
        return attrs
    
    def save(self):
        """Update user password."""
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        user.save()
        return user


class AvatarUploadSerializer(serializers.Serializer):
    """
    Serializer for avatar upload.
    """
    avatar = serializers.ImageField(required=True)
    
    def validate_avatar(self, value):
        """Validate avatar file."""
        # Max 5MB
        max_size = 5 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError("Avatar must be under 5MB.")
        
        # Validate image format
        valid_content_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
        if value.content_type not in valid_content_types:
            raise serializers.ValidationError(
                "Invalid image format. Supported formats: JPEG, PNG, GIF, WebP."
            )
        
        return value


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating user profile.
    """
    class Meta:
        model = User
        fields = ['first_name', 'last_name']
    
    def update(self, instance, validated_data):
        """Update user profile."""
        instance.first_name = validated_data.get('first_name', instance.first_name)
        instance.last_name = validated_data.get('last_name', instance.last_name)
        instance.save()
        return instance


class PasswordResetSerializer(serializers.Serializer):
    """
    Serializer for password reset request.
    """
    email = serializers.EmailField(required=True)
    
    def validate_email(self, value):
        """Validate email format."""
        return value.lower()


class PasswordResetConfirmSerializer(serializers.Serializer):
    """
    Serializer for password reset confirmation.
    """
    uid = serializers.CharField(required=True)
    token = serializers.CharField(required=True)
    new_password = serializers.CharField(
        required=True,
        write_only=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    new_password_confirm = serializers.CharField(
        required=True,
        write_only=True,
        style={'input_type': 'password'}
    )
    
    def validate(self, attrs):
        """Validate passwords match."""
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({
                "new_password": "Passwords don't match."
            })
        return attrs
