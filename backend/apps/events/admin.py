"""
Django Admin Configuration for Events App with django-unfold
"""
from django.contrib import admin
from unfold.admin import ModelAdmin as UnfoldModelAdmin, TabularInline as UnfoldTabularInline
from .models import Event, Session, Speaker
from backend.apps.notifications.models import CheckIn


class SessionInline(UnfoldTabularInline):
    """
    Inline admin for Session model within Event admin
    """
    model = Session
    extra = 0
    fields = ['title', 'type', 'date', 'start_time', 'status', 'capacity']
    readonly_fields = ['registered_count']


@admin.register(Event)
class EventAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Event model with django-unfold enhancements
    """
    list_display = ['title', 'edition', 'status', 'date', 'location', 'companies_count', 'registered_count']
    list_filter = ['status', 'is_virtual', 'is_hybrid', 'date']
    search_fields = ['title', 'location', 'description']
    ordering = ['-date']
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ['uuid', 'companies_count', 'sessions_count', 'registered_count', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'title', 'title_ar', 'slug', 'edition', 'status')
        }),
        ('Dates & Location', {
            'fields': ('date', 'end_date', 'location', 'is_virtual', 'is_hybrid')
        }),
        ('Media', {
            'fields': ('cover_image', 'logo_url', 'primary_color', 'description')
        }),
        ('Registration', {
            'fields': ('registration_open', 'registration_close_date', 'max_capacity')
        }),
        ('Stats', {
            'fields': ('companies_count', 'sessions_count', 'registered_count'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [SessionInline]
    compressed_fields = True


@admin.register(Session)
class SessionAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Session model
    """
    list_display = ['title', 'event', 'type', 'date', 'start_time', 'status', 'capacity', 'registered_count']
    list_filter = ['type', 'status', 'date', 'requires_ticket']
    search_fields = ['title', 'description', 'room_location']
    ordering = ['date', 'start_time']
    readonly_fields = ['uuid', 'registered_count', 'waitlist_count', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'event', 'title', 'title_ar', 'type', 'status')
        }),
        ('Schedule', {
            'fields': ('date', 'start_time', 'end_time', 'is_all_day', 'room_location')
        }),
        ('Capacity', {
            'fields': ('capacity', 'registered_count', 'waitlist_count', 'requires_ticket')
        }),
        ('Details', {
            'fields': ('description', 'recording_url', 'sponsored_by')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(Speaker)
class SpeakerAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Speaker model
    """
    list_display = ['name', 'title', 'company', 'linkedin']
    list_filter = ['company']
    search_fields = ['name', 'company', 'bio']
    ordering = ['name']
    readonly_fields = ['uuid', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'name', 'title', 'company', 'avatar')
        }),
        ('Details', {
            'fields': ('bio', 'linkedin')
        }),
        ('Sessions', {
            'fields': ('sessions',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(CheckIn)
class CheckInAdmin(UnfoldModelAdmin):
    """
    Admin configuration for CheckIn model - Manual check-in station management
    """
    list_display = ['user', 'event', 'method', 'badge_tier', 'checked_in_at']
    list_filter = ['method', 'event', 'checked_in_at']
    search_fields = ['user__email', 'user__first_name', 'user__last_name']
    ordering = ['-checked_in_at']
    readonly_fields = ['uuid', 'checked_in_at']
    
    compressed_fields = True
