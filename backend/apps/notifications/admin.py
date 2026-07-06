"""
Django Admin Configuration for Notifications App with django-unfold
"""
from django.contrib import admin
from unfold.admin import ModelAdmin as UnfoldModelAdmin
from .models import Notification, Message


@admin.register(Notification)
class NotificationAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Notification model
    """
    list_display = ['user', 'type', 'title', 'read', 'created_at']
    list_filter = ['type', 'read', 'created_at']
    search_fields = ['user__email', 'title', 'body']
    ordering = ['-created_at']
    readonly_fields = ['uuid', 'created_at']
    
    compressed_fields = True


@admin.register(Message)
class MessageAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Message model
    """
    list_display = ['connection', 'sender', 'sent_at', 'read_at']
    list_filter = ['sent_at']
    search_fields = ['body', 'sender__email']
    ordering = ['-sent_at']
    readonly_fields = ['uuid', 'sent_at']
    
    compressed_fields = True