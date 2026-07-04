"""
Django Admin Configuration for Accounts App with django-unfold
"""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from unfold.admin import ModelAdmin as UnfoldModelAdmin
from unfold.decorators import action
from .models import User, UserProfile


@admin.register(User)
class UserAdmin(BaseUserAdmin, UnfoldModelAdmin):
    """
    Admin configuration for User model with django-unfold enhancements
    """
    list_display = ['email', 'first_name', 'last_name', 'role', 'status', 'is_active', 'created_at']
    list_filter = ['role', 'status', 'is_active', 'is_deleted', 'created_at']
    search_fields = ['email', 'first_name', 'last_name']
    ordering = ['-created_at']
    readonly_fields = ['uuid', 'created_at', 'updated_at', 'last_login', 'deleted_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'email', 'first_name', 'last_name', 'avatar')
        }),
        ('Role & Status', {
            'fields': ('role', 'status', 'is_active', 'is_staff', 'is_superuser')
        }),
        ('Soft Delete', {
            'fields': ('is_deleted', 'deleted_at'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'last_login'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True
    warn_unsaved_form = True
    
    @action(description="Activate selected users")
    def activate_users(self, request, queryset):
        updated = queryset.update(status='active', is_active=True, is_deleted=False)
        self.message_user(request, f"{updated} users activated successfully.")
    
    @action(description="Suspend selected users")
    def suspend_users(self, request, queryset):
        updated = queryset.update(status='suspended', is_active=False)
        self.message_user(request, f"{updated} users suspended successfully.")


@admin.register(UserProfile)
class UserProfileAdmin(UnfoldModelAdmin):
    """
    Admin configuration for UserProfile model
    """
    list_display = ['user', 'profile_visibility', 'job_search_status', 'preferred_language', 'timezone']
    list_filter = ['profile_visibility', 'job_search_status', 'email_notifications', 'push_notifications']
    search_fields = ['user__email', 'user__first_name', 'user__last_name']
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('User', {
            'fields': ('user',)
        }),
        ('Notification Preferences', {
            'fields': ('email_notifications', 'push_notifications', 'sms_notifications')
        }),
        ('Privacy Settings', {
            'fields': ('profile_visibility', 'job_search_status')
        }),
        ('Preferences', {
            'fields': ('preferred_language', 'timezone')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True