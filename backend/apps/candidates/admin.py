"""
Django Admin Configuration for Candidates App with django-unfold
"""
from django.contrib import admin
from unfold.admin import ModelAdmin as UnfoldModelAdmin, TabularInline as UnfoldTabularInline
from unfold.decorators import action
from .models import CandidateProfile, Application, Meeting, Connection, Interview, Offer, Achievement


class ApplicationInline(UnfoldTabularInline):
    """
    Inline admin for Application model within CandidateProfile admin
    """
    model = Application
    extra = 0
    fields = ['job', 'company', 'source', 'status', 'submitted_at']
    readonly_fields = ['submitted_at']


class MeetingInline(UnfoldTabularInline):
    """
    Inline admin for Meeting model within CandidateProfile admin
    """
    model = Meeting
    extra = 0
    fields = ['company', 'date', 'time', 'type', 'status']
    readonly_fields = ['created_at']


class AchievementInline(UnfoldTabularInline):
    """
    Inline admin for Achievement model within CandidateProfile admin
    """
    model = Achievement
    extra = 0
    fields = ['badge', 'label', 'event', 'earned_at']
    readonly_fields = ['earned_at']


@admin.register(CandidateProfile)
class CandidateProfileAdmin(UnfoldModelAdmin):
    """
    Admin configuration for CandidateProfile model with django-unfold enhancements
    """
    list_display = ['user', 'username', 'university', 'major', 'graduation_year', 'profile_score', 'usam_points']
    list_filter = ['university', 'major', 'graduation_year', 'is_public_profile']
    search_fields = ['user__email', 'user__first_name', 'user__last_name', 'username', 'university']
    ordering = ['-profile_score', '-usam_points']
    readonly_fields = ['uuid', 'profile_score', 'usam_points', 'created_at', 'updated_at']
    
    fieldsets = (
        ('User', {
            'fields': ('uuid', 'user', 'username')
        }),
        ('Profile', {
            'fields': ('headline', 'headline_ar', 'bio', 'avatar')
        }),
        ('Education', {
            'fields': ('university', 'major', 'graduation_year')
        }),
        ('Skills & Interests', {
            'fields': ('skills', 'interests', 'career_goals')
        }),
        ('Documents', {
            'fields': ('cv_file', 'cv_filename', 'linkedin', 'portfolio_url')
        }),
        ('Preferences', {
            'fields': ('preferred_job_type', 'preferred_location', 'preferred_industries')
        }),
        ('Gamification', {
            'fields': ('profile_score', 'usam_points')
        }),
        ('Privacy', {
            'fields': ('is_public_profile', 'allow_ai_data_usage')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [ApplicationInline, MeetingInline, AchievementInline]
    compressed_fields = True
    
    @action(description="Award 100 USAM points")
    def award_points(self, request, queryset):
        for profile in queryset:
            profile.usam_points += 100
            profile.save()
        self.message_user(request, f"Awarded 100 points to {queryset.count()} candidates.")


@admin.register(Application)
class ApplicationAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Application model
    """
    list_display = ['candidate', 'job', 'company', 'source', 'status', 'submitted_at']
    list_filter = ['source', 'status', 'submitted_at']
    search_fields = ['candidate__user__email', 'job__title', 'company__name']
    ordering = ['-submitted_at']
    readonly_fields = ['uuid', 'submitted_at', 'last_updated', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'candidate', 'job', 'company', 'event')
        }),
        ('Application Details', {
            'fields': ('source', 'cover_note', 'cv_filename')
        }),
        ('Status', {
            'fields': ('status',)
        }),
        ('Timestamps', {
            'fields': ('submitted_at', 'last_updated', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(Meeting)
class MeetingAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Meeting model
    """
    list_display = ['candidate', 'company', 'date', 'time', 'type', 'status', 'candidate_rating']
    list_filter = ['type', 'status', 'date']
    search_fields = ['candidate__user__email', 'company__name']
    ordering = ['date', 'time']
    readonly_fields = ['uuid', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'candidate', 'recruiter', 'company', 'event', 'booth')
        }),
        ('Schedule', {
            'fields': ('date', 'time', 'duration', 'type')
        }),
        ('Status', {
            'fields': ('status', 'notes')
        }),
        ('Ratings', {
            'fields': ('candidate_rating', 'internal_rating', 'assigned_recruiter')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(Connection)
class ConnectionAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Connection model
    """
    list_display = ['candidate', 'company', 'source', 'status', 'messaging_enabled', 'created_at']
    list_filter = ['source', 'status', 'messaging_enabled']
    search_fields = ['candidate__user__email', 'company__name']
    ordering = ['-created_at']
    readonly_fields = ['uuid', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'candidate', 'company', 'recruiter')
        }),
        ('Connection Details', {
            'fields': ('source', 'status', 'messaging_enabled', 'post_fair_expires_at')
        }),
        ('History', {
            'fields': ('interaction_history',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(Interview)
class InterviewAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Interview model
    """
    list_display = ['candidate', 'company', 'job', 'type', 'status', 'outcome']
    list_filter = ['type', 'status', 'outcome']
    search_fields = ['candidate__user__email', 'company__name', 'job__title']
    ordering = ['-created_at']
    readonly_fields = ['uuid', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'application', 'candidate', 'company', 'job')
        }),
        ('Interview Details', {
            'fields': ('type', 'status', 'outcome')
        }),
        ('Scheduling', {
            'fields': ('proposed_slots', 'confirmed_slot')
        }),
        ('Notes', {
            'fields': ('employer_notes', 'candidate_notes', 'candidate_rating')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(Offer)
class OfferAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Offer model
    """
    list_display = ['candidate', 'company', 'role', 'status', 'expiry_date']
    list_filter = ['status', 'expiry_date']
    search_fields = ['candidate__user__email', 'company__name', 'role']
    ordering = ['-created_at']
    readonly_fields = ['uuid', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'interview', 'candidate', 'company', 'job')
        }),
        ('Offer Details', {
            'fields': ('role', 'salary_range', 'start_date', 'expiry_date')
        }),
        ('Status', {
            'fields': ('status', 'message')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(Achievement)
class AchievementAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Achievement model
    """
    list_display = ['candidate', 'label', 'badge', 'earned_at']
    list_filter = ['badge', 'earned_at']
    search_fields = ['candidate__user__email', 'label']
    ordering = ['-earned_at']
    readonly_fields = ['uuid', 'earned_at', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'candidate', 'event')
        }),
        ('Achievement', {
            'fields': ('badge', 'label', 'description')
        }),
        ('Timestamps', {
            'fields': ('earned_at', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True