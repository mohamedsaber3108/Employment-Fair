"""
Serializers for Candidates API
"""
from rest_framework import serializers
from .models import (
    CandidateProfile, Application, Meeting, Connection,
    Interview, Offer, Achievement
)


class CandidateProfileSerializer(serializers.ModelSerializer):
    """
    Full serializer for CandidateProfile model.
    """
    email = serializers.EmailField(source='user.email', read_only=True)
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    avatar = serializers.ImageField(source='user.avatar', read_only=True)
    
    class Meta:
        model = CandidateProfile
        fields = [
            'uuid', 'email', 'full_name', 'first_name', 'last_name', 'avatar',
            'username', 'headline', 'headline_ar', 'bio', 'university',
            'major', 'graduation_year', 'skills', 'interests', 'career_goals',
            'cv_file', 'cv_filename', 'linkedin', 'portfolio_url',
            'preferred_job_type', 'preferred_location', 'preferred_industries',
            'profile_score', 'usam_points', 'is_public_profile', 'created_at'
        ]
        read_only_fields = [
            'uuid', 'email', 'full_name', 'profile_score',
            'usam_points', 'created_at'
        ]


class CandidateProfileUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating candidate profile.
    """
    class Meta:
        model = CandidateProfile
        fields = [
            'headline', 'headline_ar', 'bio', 'university', 'major',
            'graduation_year', 'skills', 'interests', 'career_goals',
            'linkedin', 'portfolio_url', 'preferred_job_type',
            'preferred_location', 'preferred_industries', 'is_public_profile'
        ]


class CandidateListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for candidate list views.
    """
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    avatar = serializers.ImageField(source='user.avatar', read_only=True)
    
    class Meta:
        model = CandidateProfile
        fields = [
            'uuid', 'full_name', 'avatar', 'username', 'headline',
            'university', 'major', 'graduation_year', 'profile_score'
        ]


class ApplicationSerializer(serializers.ModelSerializer):
    """
    Full serializer for Application model.
    """
    job_title = serializers.CharField(source='job.title', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    source_display = serializers.CharField(source='get_source_display', read_only=True)
    
    class Meta:
        model = Application
        fields = [
            'uuid', 'candidate', 'job', 'job_title', 'company',
            'company_name', 'company_logo', 'event', 'source',
            'source_display', 'cover_note', 'cv_filename', 'status',
            'status_display', 'submitted_at', 'last_updated'
        ]
        read_only_fields = ['uuid', 'submitted_at', 'last_updated']


class ApplicationCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating applications.
    """
    class Meta:
        model = Application
        fields = ['job', 'company', 'event', 'source', 'cover_note', 'cv_filename']
    
    def validate(self, attrs):
        # Check if already applied
        candidate = self.context['request'].user.candidate_profile
        job = attrs['job']
        
        if Application.objects.filter(candidate=candidate, job=job).exists():
            raise serializers.ValidationError({
                'job': 'You have already applied to this job.'
            })
        
        return attrs


class ApplicationListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for application list views.
    """
    job_title = serializers.CharField(source='job.title', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Application
        fields = [
            'uuid', 'job_title', 'company_name', 'company_logo',
            'status', 'status_display', 'submitted_at'
        ]


class MeetingSerializer(serializers.ModelSerializer):
    """
    Full serializer for Meeting model.
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    recruiter_name = serializers.SerializerMethodField()
    recruiter_title = serializers.CharField(source='recruiter.title', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    
    class Meta:
        model = Meeting
        fields = [
            'uuid', 'candidate', 'recruiter', 'recruiter_name',
            'recruiter_title', 'company', 'company_name', 'company_logo',
            'event', 'booth', 'type', 'type_display', 'date', 'time',
            'duration', 'status', 'status_display', 'notes',
            'candidate_rating', 'created_at'
        ]
        read_only_fields = ['uuid', 'created_at']
    
    def get_recruiter_name(self, obj):
        return obj.recruiter.user.get_full_name() if obj.recruiter else None


class MeetingListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for meeting list views.
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    recruiter_name = serializers.SerializerMethodField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Meeting
        fields = [
            'uuid', 'company_name', 'recruiter_name', 'type',
            'date', 'time', 'duration', 'status', 'status_display'
        ]
    
    def get_recruiter_name(self, obj):
        return obj.recruiter.user.get_full_name() if obj.recruiter else None


class ConnectionSerializer(serializers.ModelSerializer):
    """
    Full serializer for Connection model.
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    recruiter_name = serializers.SerializerMethodField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    source_display = serializers.CharField(source='get_source_display', read_only=True)
    
    class Meta:
        model = Connection
        fields = [
            'uuid', 'candidate', 'company', 'company_name', 'company_logo',
            'recruiter', 'recruiter_name', 'source', 'source_display',
            'status', 'status_display', 'messaging_enabled',
            'post_fair_expires_at', 'interaction_history', 'created_at'
        ]
        read_only_fields = ['uuid', 'created_at']
    
    def get_recruiter_name(self, obj):
        return obj.recruiter.user.get_full_name() if obj.recruiter else None


class ConnectionListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for connection list views.
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Connection
        fields = [
            'uuid', 'company_name', 'company_logo', 'status',
            'status_display', 'messaging_enabled', 'created_at'
        ]


class InterviewSerializer(serializers.ModelSerializer):
    """
    Full serializer for Interview model.
    """
    job_title = serializers.CharField(source='job.title', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    outcome_display = serializers.CharField(source='get_outcome_display', read_only=True)
    
    class Meta:
        model = Interview
        fields = [
            'uuid', 'application', 'candidate', 'company', 'company_name',
            'company_logo', 'job', 'job_title', 'type', 'type_display',
            'status', 'status_display', 'outcome', 'outcome_display',
            'proposed_slots', 'confirmed_slot', 'employer_notes',
            'candidate_notes', 'candidate_rating', 'created_at'
        ]
        read_only_fields = ['uuid', 'created_at']


class InterviewListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for interview list views.
    """
    job_title = serializers.CharField(source='job.title', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Interview
        fields = [
            'uuid', 'job_title', 'company_name', 'type', 'status',
            'status_display', 'created_at'
        ]


class OfferSerializer(serializers.ModelSerializer):
    """
    Full serializer for Offer model.
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)
    job_title = serializers.CharField(source='job.title', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Offer
        fields = [
            'uuid', 'interview', 'candidate', 'company', 'company_name',
            'company_logo', 'job', 'job_title', 'role', 'salary_range',
            'start_date', 'expiry_date', 'status', 'status_display',
            'message', 'created_at'
        ]
        read_only_fields = ['uuid', 'created_at']


class OfferListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for offer list views.
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    job_title = serializers.CharField(source='job.title', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Offer
        fields = [
            'uuid', 'company_name', 'job_title', 'role', 'salary_range',
            'expiry_date', 'status', 'status_display', 'created_at'
        ]


class AchievementSerializer(serializers.ModelSerializer):
    """
    Serializer for Achievement model.
    """
    event_title = serializers.CharField(source='event.title', read_only=True)
    
    class Meta:
        model = Achievement
        fields = [
            'uuid', 'event', 'event_title', 'badge', 'label',
            'description', 'earned_at'
        ]
        read_only_fields = ['uuid', 'earned_at']


class CVUploadSerializer(serializers.Serializer):
    """
    Serializer for CV upload.
    """
    cv_file = serializers.FileField(required=True)
    
    def validate_cv_file(self, value):
        """Validate CV file."""
        # Max 10MB
        max_size = 10 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError("CV must be under 10MB.")
        
        # Validate file format
        valid_content_types = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]
        if value.content_type not in valid_content_types:
            raise serializers.ValidationError(
                "Invalid file format. Supported formats: PDF, DOC, DOCX."
            )
        
        return value