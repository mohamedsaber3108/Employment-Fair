"""
Custom User Model for Employment Fair Backend
"""
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _
import uuid

from .managers import UserManager


class User(AbstractUser):
    """
    Custom User model for USAM platform
    """
    
    class Role(models.TextChoices):
        CANDIDATE = 'candidate', _('Candidate')
        EMPLOYER = 'employer', _('Employer')
        ORGANIZER = 'organizer', _('Organizer')
        OWNER = 'owner', _('Platform Owner')
    
    class Status(models.TextChoices):
        ACTIVE = 'active', _('Active')
        INACTIVE = 'inactive', _('Inactive')
        SUSPENDED = 'suspended', _('Suspended')
    
    # Primary key
    uuid = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True,
        db_index=True
    )
    
    # Authentication fields
    email = models.EmailField(
        _('email address'),
        unique=True,
        db_index=True
    )
    
    # Override username to be optional
    username = models.CharField(
        _('username'),
        max_length=150,
        unique=True,
        null=True,
        blank=True
    )
    
    # Role and status
    role = models.CharField(
        _('role'),
        max_length=20,
        choices=Role.choices,
        default=Role.CANDIDATE,
        db_index=True
    )
    status = models.CharField(
        _('status'),
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True
    )
    
    # Profile picture
    avatar = models.ImageField(
        _('avatar'),
        upload_to='avatars/',
        null=True,
        blank=True
    )
    
    # Soft delete
    is_deleted = models.BooleanField(default=False, db_index=True)
    deleted_at = models.DateTimeField(null=True, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']
    
    objects = UserManager()
    
    class Meta:
        db_table = 'accounts_users'
        verbose_name = _('user')
        verbose_name_plural = _('users')
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['email', 'role']),
            models.Index(fields=['is_deleted', 'status']),
        ]
    
    def __str__(self):
        return f"{self.get_full_name()} ({self.email})"
    
    def get_full_name(self):
        """
        Return the first_name plus the last_name, with a space in between.
        """
        full_name = f'{self.first_name} {self.last_name}'.strip()
        return full_name if full_name else self.email
    
    @property
    def is_candidate(self):
        return self.role == self.Role.CANDIDATE
    
    @property
    def is_employer(self):
        return self.role == self.Role.EMPLOYER
    
    @property
    def is_organizer(self):
        return self.role == self.Role.ORGANIZER
    
    @property
    def is_owner(self):
        return self.role == self.Role.OWNER


class UserProfile(models.Model):
    """
    Extended user profile with additional settings and preferences.
    """
    
    uuid = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True,
        db_index=True
    )
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )
    
    # Notification preferences
    email_notifications = models.BooleanField(default=True)
    push_notifications = models.BooleanField(default=True)
    sms_notifications = models.BooleanField(default=False)
    
    # Privacy settings
    profile_visibility = models.CharField(
        max_length=20,
        choices=[
            ('public', 'Public'),
            ('private', 'Private'),
            ('connections_only', 'Connections Only'),
        ],
        default='public'
    )
    
    # Job search preferences (for candidates)
    job_search_status = models.CharField(
        max_length=25,
        choices=[
            ('actively_looking', 'Actively Looking'),
            ('open_to_opportunities', 'Open to Opportunities'),
            ('not_looking', 'Not Looking'),
        ],
        default='open_to_opportunities',
        blank=True
    )
    
    # Language and timezone preferences
    preferred_language = models.CharField(
        max_length=10,
        default='en'
    )
    timezone = models.CharField(
        max_length=50,
        default='UTC'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'accounts_user_profiles'
        verbose_name = _('user profile')
        verbose_name_plural = _('user profiles')
    
    def __str__(self):
        return f"Profile of {self.user.email}"