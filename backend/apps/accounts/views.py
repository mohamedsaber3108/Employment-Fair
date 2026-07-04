"""
Views for Authentication and User Management
"""
from rest_framework import status, generics, views
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.conf import settings
from drf_spectacular.utils import extend_schema, OpenApiParameter

from .serializers import (
    UserSerializer, UserDetailSerializer, RegisterSerializer,
    LoginSerializer, ChangePasswordSerializer, AvatarUploadSerializer,
    UserProfileUpdateSerializer, PasswordResetSerializer, PasswordResetConfirmSerializer
)

User = get_user_model()


@extend_schema(tags=['Authentication'])
class RegisterView(generics.CreateAPIView):
    """
    User registration endpoint.
    Creates a new user account and returns authentication tokens.
    """
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Generate tokens for immediate login
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'success': True,
            'data': {
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh)
                }
            },
            'message': 'Registration successful',
            'errors': None
        }, status=status.HTTP_201_CREATED)


@extend_schema(tags=['Authentication'])
class LoginView(views.APIView):
    """
    User login endpoint.
    Validates credentials and returns user data with tokens.
    """
    permission_classes = [AllowAny]
    serializer_class = LoginSerializer
    
    @extend_schema(
        request=LoginSerializer,
        responses={200: UserSerializer}
    )
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'success': True,
            'data': {
                'user': UserSerializer(user).data,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh)
                }
            },
            'message': 'Login successful',
            'errors': None
        })


@extend_schema(tags=['Authentication'])
class LogoutView(views.APIView):
    """
    User logout endpoint.
    Blacklists the refresh token to prevent further use.
    """
    permission_classes = [IsAuthenticated]
    
    @extend_schema(
        request={'type': 'object', 'properties': {'refresh': {'type': 'string'}}}
    )
    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            
            return Response({
                'success': True,
                'data': None,
                'message': 'Logout successful',
                'errors': None
            })
        except Exception as e:
            return Response({
                'success': False,
                'data': None,
                'message': 'Logout failed',
                'errors': {'detail': str(e)}
            }, status=status.HTTP_400_BAD_REQUEST)


@extend_schema(tags=['User Profile'])
class UserProfileView(views.APIView):
    """
    Get and update current user profile.
    """
    permission_classes = [IsAuthenticated]
    
    @extend_schema(responses={200: UserDetailSerializer})
    def get(self, request):
        """Get current user profile."""
        serializer = UserDetailSerializer(request.user)
        return Response({
            'success': True,
            'data': serializer.data,
            'message': 'Success',
            'errors': None
        })
    
    @extend_schema(
        request=UserProfileUpdateSerializer,
        responses={200: UserDetailSerializer}
    )
    def patch(self, request):
        """Update current user profile."""
        serializer = UserProfileUpdateSerializer(
            request.user,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        return Response({
            'success': True,
            'data': UserDetailSerializer(request.user).data,
            'message': 'Profile updated successfully',
            'errors': None
        })
    
    def delete(self, request):
        """Soft delete user account."""
        user = request.user
        user.is_deleted = True
        user.deleted_at = timezone.now()
        user.is_active = False
        user.save()
        
        return Response({
            'success': True,
            'data': None,
            'message': 'Account deleted successfully',
            'errors': None
        })


@extend_schema(tags=['User Profile'])
class ChangePasswordView(views.APIView):
    """
    Change user password.
    """
    permission_classes = [IsAuthenticated]
    
    @extend_schema(request=ChangePasswordSerializer)
    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        return Response({
            'success': True,
            'data': None,
            'message': 'Password changed successfully',
            'errors': None
        })


@extend_schema(tags=['User Profile'])
class AvatarUploadView(views.APIView):
    """
    Upload user avatar.
    """
    permission_classes = [IsAuthenticated]
    
    @extend_schema(request=AvatarUploadSerializer)
    def post(self, request):
        serializer = AvatarUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        request.user.avatar = serializer.validated_data['avatar']
        request.user.save()
        
        return Response({
            'success': True,
            'data': {
                'avatar_url': request.user.avatar.url if request.user.avatar else None
            },
            'message': 'Avatar uploaded successfully',
            'errors': None
        })
    
    def delete(self, request):
        """Remove user avatar."""
        request.user.avatar.delete(save=True)
        
        return Response({
            'success': True,
            'data': None,
            'message': 'Avatar removed successfully',
            'errors': None
        })


@extend_schema(tags=['Authentication'])
class PasswordResetView(views.APIView):
    """
    Request password reset.
    Sends an email with password reset link.
    """
    permission_classes = [AllowAny]
    
    @extend_schema(request=PasswordResetSerializer)
    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        email = serializer.validated_data['email']
        
        try:
            user = User.objects.get(email=email, is_deleted=False)
            
            # Generate reset token
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            
            # Build reset URL (frontend should handle this route)
            reset_url = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}/"
            
            # Send email
            subject = 'Password Reset Request'
            message = f'''
            Hello {user.get_full_name()},
            
            You requested a password reset. Click the link below to reset your password:
            
            {reset_url}
            
            If you didn't request this, please ignore this email.
            
            The link will expire in 24 hours.
            '''
            
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False
            )
            
        except User.DoesNotExist:
            # Don't reveal that user doesn't exist
            pass
        
        return Response({
            'success': True,
            'data': None,
            'message': 'If an account with that email exists, a password reset link has been sent.',
            'errors': None
        })


@extend_schema(tags=['Authentication'])
class PasswordResetConfirmView(views.APIView):
    """
    Confirm password reset.
    Validates token and sets new password.
    """
    permission_classes = [AllowAny]
    
    @extend_schema(request=PasswordResetConfirmSerializer)
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        uid = serializer.validated_data['uid']
        token = serializer.validated_data['token']
        new_password = serializer.validated_data['new_password']
        
        try:
            # Decode user ID
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_id, is_deleted=False)
            
            # Verify token
            if not default_token_generator.check_token(user, token):
                return Response({
                    'success': False,
                    'data': None,
                    'message': 'Invalid or expired token',
                    'errors': {'token': 'Invalid or expired token'}
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Set new password
            user.set_password(new_password)
            user.save()
            
            return Response({
                'success': True,
                'data': None,
                'message': 'Password reset successful',
                'errors': None
            })
            
        except (User.DoesNotExist, ValueError, TypeError):
            return Response({
                'success': False,
                'data': None,
                'message': 'Invalid reset link',
                'errors': {'uid': 'Invalid reset link'}
            }, status=status.HTTP_400_BAD_REQUEST)
