"""
Serializers for Companies & Jobs API
"""
from rest_framework import serializers
from .models import Company, Booth, Job, Recruiter


class CompanySerializer(serializers.ModelSerializer):
    """
    Full serializer for Company model.
    """
    size_display = serializers.CharField(source='get_size_display', read_only=True)
    sponsor_tier_display = serializers.CharField(source='get_sponsor_tier_display', read_only=True)
    approval_status_display = serializers.CharField(source='get_approval_status_display', read_only=True)
    
    class Meta:
        model = Company
        fields = [
            'uuid', 'name', 'name_ar', 'logo', 'cover_image',
            'industry', 'size', 'size_display', 'location', 'about',
            'about_ar', 'website', 'sponsor_tier', 'sponsor_tier_display',
            'booth_tier', 'featured', 'approval_status',
            'approval_status_display', 'open_roles',
            'usam_editions_participated', 'created_at'
        ]
        read_only_fields = [
            'uuid', 'open_roles', 'usam_editions_participated', 'created_at'
        ]


class CompanyListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for company list views.
    """
    size_display = serializers.CharField(source='get_size_display', read_only=True)
    
    class Meta:
        model = Company
        fields = [
            'uuid', 'name', 'logo', 'industry', 'size', 'size_display',
            'sponsor_tier', 'featured', 'open_roles'
        ]


class CompanyDetailSerializer(serializers.ModelSerializer):
    """
    Detailed serializer for single company view.
    """
    size_display = serializers.CharField(source='get_size_display', read_only=True)
    sponsor_tier_display = serializers.CharField(source='get_sponsor_tier_display', read_only=True)
    approval_status_display = serializers.CharField(source='get_approval_status_display', read_only=True)
    active_jobs_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Company
        fields = [
            'uuid', 'name', 'name_ar', 'logo', 'cover_image',
            'industry', 'size', 'size_display', 'location', 'about',
            'about_ar', 'website', 'sponsor_tier', 'sponsor_tier_display',
            'booth_tier', 'featured', 'approval_status',
            'approval_status_display', 'open_roles', 'active_jobs_count',
            'usam_editions_participated', 'created_at'
        ]
        read_only_fields = [
            'uuid', 'open_roles', 'usam_editions_participated', 'created_at'
        ]
    
    def get_active_jobs_count(self, obj):
        return obj.jobs.filter(status='active').count()


class BoothSerializer(serializers.ModelSerializer):
    """
    Full serializer for Booth model.
    """
    company = CompanyListSerializer(read_only=True)
    tier_display = serializers.CharField(source='get_tier_display', read_only=True)
    
    class Meta:
        model = Booth
        fields = [
            'uuid', 'company', 'event', 'section', 'position_x',
            'position_y', 'tier', 'tier_display', 'is_live', 'is_open',
            'accent_color', 'banner_url', 'video_url', 'chat_enabled',
            'visit_count', 'cv_drop_count', 'chat_message_count', 'created_at'
        ]
        read_only_fields = [
            'uuid', 'visit_count', 'cv_drop_count',
            'chat_message_count', 'created_at'
        ]


class BoothListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for booth list views.
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    
    class Meta:
        model = Booth
        fields = [
            'uuid', 'company_name', 'company_logo', 'section',
            'position_x', 'position_y', 'tier', 'is_live', 'is_open'
        ]


class JobSerializer(serializers.ModelSerializer):
    """
    Full serializer for Job model.
    """
    company = CompanyListSerializer(read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    seniority_display = serializers.CharField(source='get_seniority_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Job
        fields = [
            'uuid', 'company', 'event', 'title', 'title_ar', 'type',
            'type_display', 'seniority', 'seniority_display', 'location',
            'salary_range', 'description', 'requirements', 'skills',
            'deadline', 'status', 'status_display', 'featured',
            'applicants_count', 'created_at'
        ]
        read_only_fields = ['uuid', 'applicants_count', 'created_at']


class JobListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for job list views.
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    company_industry = serializers.CharField(source='company.industry', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    seniority_display = serializers.CharField(source='get_seniority_display', read_only=True)
    
    class Meta:
        model = Job
        fields = [
            'uuid', 'company_name', 'company_logo', 'company_industry',
            'title', 'type', 'type_display', 'seniority', 'seniority_display',
            'location', 'status', 'featured', 'applicants_count', 'deadline'
        ]


class JobDetailSerializer(serializers.ModelSerializer):
    """
    Detailed serializer for single job view.
    """
    company = CompanyDetailSerializer(read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    seniority_display = serializers.CharField(source='get_seniority_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    is_expired = serializers.SerializerMethodField()
    
    class Meta:
        model = Job
        fields = [
            'uuid', 'company', 'event', 'title', 'title_ar', 'type',
            'type_display', 'seniority', 'seniority_display', 'location',
            'salary_range', 'description', 'requirements', 'skills',
            'deadline', 'status', 'status_display', 'featured',
            'applicants_count', 'is_expired', 'created_at'
        ]
        read_only_fields = ['uuid', 'applicants_count', 'created_at']
    
    def get_is_expired(self, obj):
        if obj.deadline:
            from django.utils import timezone
            return obj.deadline < timezone.now().date()
        return False


class RecruiterSerializer(serializers.ModelSerializer):
    """
    Serializer for Recruiter model.
    """
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    
    class Meta:
        model = Recruiter
        fields = [
            'uuid', 'user', 'user_name', 'user_email', 'company',
            'company_name', 'title', 'role', 'role_display',
            'assigned_job_categories', 'is_online', 'created_at'
        ]
        read_only_fields = ['uuid', 'created_at']


class RecruiterListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for recruiter list views.
    """
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    
    class Meta:
        model = Recruiter
        fields = [
            'uuid', 'user_name', 'company_name', 'title', 'role', 'is_online'
        ]