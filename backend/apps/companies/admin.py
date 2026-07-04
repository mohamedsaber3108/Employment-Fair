"""
Django Admin Configuration for Companies App with django-unfold
"""
from django.contrib import admin
from unfold.admin import ModelAdmin as UnfoldModelAdmin, TabularInline as UnfoldTabularInline
from unfold.decorators import action
from .models import Company, CompanyParticipation, Booth, Job, Recruiter


class CompanyParticipationInline(UnfoldTabularInline):
    """
    Inline admin for CompanyParticipation model within Company admin
    """
    model = CompanyParticipation
    extra = 0
    fields = ['event', 'booth_tier', 'approved_at']
    readonly_fields = ['approved_at']


class JobInline(UnfoldTabularInline):
    """
    Inline admin for Job model within Company admin
    """
    model = Job
    extra = 0
    fields = ['title', 'type', 'seniority', 'status', 'featured']
    readonly_fields = ['created_at']


class RecruiterInline(UnfoldTabularInline):
    """
    Inline admin for Recruiter model within Company admin
    """
    model = Recruiter
    extra = 0
    fields = ['user', 'title', 'role', 'is_online']
    readonly_fields = ['created_at']


@admin.register(Company)
class CompanyAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Company model with django-unfold enhancements
    """
    list_display = ['name', 'industry', 'size', 'sponsor_tier', 'featured', 'approval_status', 'open_roles']
    list_filter = ['industry', 'size', 'sponsor_tier', 'approval_status', 'featured']
    search_fields = ['name', 'about', 'industry']
    ordering = ['-featured', 'name']
    readonly_fields = ['uuid', 'open_roles', 'usam_editions_participated', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'name', 'name_ar', 'logo', 'cover_image')
        }),
        ('Details', {
            'fields': ('industry', 'size', 'location', 'about', 'about_ar', 'website')
        }),
        ('Fair Status', {
            'fields': ('sponsor_tier', 'booth_tier', 'featured', 'approval_status')
        }),
        ('Stats', {
            'fields': ('open_roles', 'usam_editions_participated', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [CompanyParticipationInline, JobInline, RecruiterInline]
    compressed_fields = True
    
    @action(description="Approve selected companies")
    def approve_companies(self, request, queryset):
        updated = queryset.update(approval_status='active')
        self.message_user(request, f"{updated} companies approved successfully.")
    
    @action(description="Mark as featured")
    def mark_featured(self, request, queryset):
        updated = queryset.update(featured=True)
        self.message_user(request, f"{updated} companies marked as featured.")


@admin.register(CompanyParticipation)
class CompanyParticipationAdmin(UnfoldModelAdmin):
    """
    Admin configuration for CompanyParticipation model
    """
    list_display = ['company', 'event', 'booth_tier', 'approved_at']
    list_filter = ['booth_tier', 'event']
    search_fields = ['company__name', 'event__title']
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Participation', {
            'fields': ('company', 'event', 'booth_tier')
        }),
        ('Approval', {
            'fields': ('approved_at',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(Booth)
class BoothAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Booth model
    """
    list_display = ['company', 'event', 'section', 'tier', 'is_live', 'is_open', 'visit_count']
    list_filter = ['tier', 'is_live', 'is_open', 'event']
    search_fields = ['company__name', 'section']
    ordering = ['section', 'position_x']
    readonly_fields = ['uuid', 'visit_count', 'cv_drop_count', 'chat_message_count', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'company', 'event')
        }),
        ('Position', {
            'fields': ('section', 'position_x', 'position_y', 'tier')
        }),
        ('Status', {
            'fields': ('is_live', 'is_open', 'chat_enabled')
        }),
        ('Branding', {
            'fields': ('accent_color', 'banner_url', 'video_url')
        }),
        ('Stats', {
            'fields': ('visit_count', 'cv_drop_count', 'chat_message_count'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(Job)
class JobAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Job model
    """
    list_display = ['title', 'company', 'type', 'seniority', 'status', 'featured', 'applicants_count', 'deadline']
    list_filter = ['type', 'seniority', 'status', 'featured', 'company__industry']
    search_fields = ['title', 'description', 'skills']
    ordering = ['-featured', '-created_at']
    readonly_fields = ['uuid', 'applicants_count', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'company', 'event', 'title', 'title_ar')
        }),
        ('Job Details', {
            'fields': ('type', 'seniority', 'location', 'salary_range')
        }),
        ('Description', {
            'fields': ('description', 'requirements', 'skills')
        }),
        ('Status', {
            'fields': ('status', 'featured', 'deadline')
        }),
        ('Stats', {
            'fields': ('applicants_count',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True


@admin.register(Recruiter)
class RecruiterAdmin(UnfoldModelAdmin):
    """
    Admin configuration for Recruiter model
    """
    list_display = ['user', 'company', 'title', 'role', 'is_online']
    list_filter = ['role', 'is_online', 'company']
    search_fields = ['user__email', 'user__first_name', 'user__last_name', 'title']
    ordering = ['user__first_name']
    readonly_fields = ['uuid', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('uuid', 'user', 'company', 'title', 'role')
        }),
        ('Settings', {
            'fields': ('assigned_job_categories', 'is_online')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    compressed_fields = True