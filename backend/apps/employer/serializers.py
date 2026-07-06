"""
Employer App Serializers - Serializers for employer/recruiter functionality
"""
from rest_framework import serializers
from django.conf import settings
from django.utils import timezone
from backend.apps.companies.models import Company, Booth, Job, Recruiter
from backend.apps.candidates.models import (
    CandidateProfile, Application, Meeting, Connection,
    Interview, Offer
)
from backend.apps.events.models import Event


class EmployerBoothSerializer(serializers.ModelSerializer):
    """
    Serializer for employer booth management
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    event_name = serializers.CharField(source='event.title', read_only=True)
    
    class Meta:
        model = Booth
        fields = [
            'uuid', 'company', 'company_name', 'event', 'event_name',
            'section', 'position_x', 'position_y', 'tier',
            'is_live', 'is_open', 'accent_color', 'banner_url', 'video_url',
            'chat_enabled', 'visit_count', 'cv_drop_count', 'chat_message_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'uuid', 'company', 'visit_count', 'cv_drop_count', 
            'chat_message_count', 'created_at', 'updated_at'
        ]


class EmployerJobSerializer(serializers.ModelSerializer):
    """
    Serializer for employer job management
    """
    company_name = serializers.CharField(source='company.name', read_only=True)
    event_name = serializers.CharField(source='event.title', read_only=True)
    applications_count = serializers.IntegerField(source='applicants_count', read_only=True)
    
    class Meta:
        model = Job
        fields = [
            'uuid', 'company', 'company_name', 'event', 'event_name',
            'title', 'title_ar', 'type', 'seniority', 'location',
            'salary_range', 'description', 'requirements', 'skills',
            'deadline', 'status', 'featured', 'applications_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['uuid', 'company', 'applicants_count', 'created_at', 'updated_at']


class EmployerJobCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating jobs
    """
    class Meta:
        model = Job
        fields = [
            'event', 'title', 'title_ar', 'type', 'seniority', 'location',
            'salary_range', 'description', 'requirements', 'skills',
            'deadline', 'featured'
        ]
    
    def validate_event(self, value):
        """Validate that the event exists and is active"""
        if value.status not in ['published', 'live']:
            raise serializers.ValidationError("Cannot create jobs for unpublished events.")
        return value


class EmployerCandidateListSerializer(serializers.ModelSerializer):
    """
    Serializer for listing candidates (employer view)
    """
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    avatar = serializers.ImageField(source='user.avatar', read_only=True)
    
    class Meta:
        model = CandidateProfile
        fields = [
            'uuid', 'username', 'full_name', 'email', 'avatar',
            'headline', 'university', 'major', 'graduation_year',
            'skills', 'profile_score', 'is_public_profile',
            'created_at', 'updated_at'
        ]


class EmployerCandidateDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed candidate view (employer view)
    """
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    avatar = serializers.ImageField(source='user.avatar', read_only=True)
    
    class Meta:
        model = CandidateProfile
        fields = [
            'uuid', 'username', 'full_name', 'email', 'avatar',
            'headline', 'headline_ar', 'bio', 'university', 'major',
            'graduation_year', 'skills', 'interests', 'career_goals',
            'cv_file', 'linkedin', 'portfolio_url',
            'preferred_job_type', 'preferred_location', 'preferred_industries',
            'profile_score', 'usam_points', 'is_public_profile',
            'created_at', 'updated_at'
        ]


class EmployerApplicationSerializer(serializers.ModelSerializer):
    """
    Serializer for employer viewing applications
    """
    candidate_name = serializers.CharField(source='candidate.user.get_full_name', read_only=True)
    candidate_email = serializers.EmailField(source='candidate.user.email', read_only=True)
    candidate_avatar = serializers.ImageField(source='candidate.user.avatar', read_only=True)
    candidate_university = serializers.CharField(source='candidate.university', read_only=True)
    candidate_major = serializers.CharField(source='candidate.major', read_only=True)
    job_title = serializers.CharField(source='job.title', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    
    class Meta:
        model = Application
        fields = [
            'uuid', 'candidate', 'candidate_name', 'candidate_email',
            'candidate_avatar', 'candidate_university', 'candidate_major',
            'job', 'job_title', 'company', 'company_name', 'event',
            'source', 'cover_note', 'cv_filename', 'status',
            'submitted_at', 'last_updated', 'created_at', 'updated_at'
        ]
        read_only_fields = ['uuid', 'submitted_at', 'last_updated', 'created_at', 'updated_at']


class EmployerApplicationUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating application status
    """
    class Meta:
        model = Application
        fields = ['status', 'last_updated']
        read_only_fields = ['last_updated']


class EmployerMeetingSerializer(serializers.ModelSerializer):
    """
    Serializer for employer meetings
    """
    candidate_name = serializers.CharField(source='candidate.user.get_full_name', read_only=True)
    candidate_email = serializers.EmailField(source='candidate.user.email', read_only=True)
    candidate_avatar = serializers.ImageField(source='candidate.user.avatar', read_only=True)
    recruiter_name = serializers.CharField(source='recruiter.user.get_full_name', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    booth_section = serializers.CharField(source='booth.section', read_only=True)
    
    class Meta:
        model = Meeting
        fields = [
            'uuid', 'candidate', 'candidate_name', 'candidate_email', 'candidate_avatar',
            'recruiter', 'recruiter_name', 'company', 'company_name',
            'event', 'booth', 'booth_section', 'type', 'date', 'time',
            'duration', 'status', 'notes', 'candidate_rating', 'internal_rating',
            'assigned_recruiter', 'created_at', 'updated_at'
        ]
        read_only_fields = ['uuid', 'created_at', 'updated_at']


class EmployerMeetingCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating meeting slots
    """
    class Meta:
        model = Meeting
        fields = [
            'candidate', 'recruiter', 'event', 'booth',
            'type', 'date', 'time', 'duration', 'notes'
        ]
    
    def validate(self, data):
        """Validate meeting data"""
        if data.get('duration', 30) > 120:
            raise serializers.ValidationError({"duration": "Meeting duration cannot exceed 120 minutes."})
        return data


class EmployerInterviewSerializer(serializers.ModelSerializer):
    """
    Serializer for employer interviews
    """
    candidate_name = serializers.CharField(source='candidate.user.get_full_name', read_only=True)
    candidate_email = serializers.EmailField(source='candidate.user.email', read_only=True)
    job_title = serializers.CharField(source='job.title', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    
    class Meta:
        model = Interview
        fields = [
            'uuid', 'application', 'candidate', 'candidate_name', 'candidate_email',
            'company', 'company_name', 'job', 'job_title', 'type', 'status', 'outcome',
            'proposed_slots', 'confirmed_slot', 'employer_notes', 'candidate_notes',
            'candidate_rating', 'created_at', 'updated_at'
        ]
        read_only_fields = ['uuid', 'created_at', 'updated_at']


class EmployerInterviewCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating interview invitations
    """
    class Meta:
        model = Interview
        fields = [
            'application', 'candidate', 'company', 'job',
            'type', 'proposed_slots', 'employer_notes'
        ]


class EmployerOfferSerializer(serializers.ModelSerializer):
    """
    Serializer for employer offers
    """
    candidate_name = serializers.CharField(source='candidate.user.get_full_name', read_only=True)
    candidate_email = serializers.EmailField(source='candidate.user.email', read_only=True)
    job_title = serializers.CharField(source='job.title', read_only=True)
    company_name = serializers.CharField(source='company.name', read_only=True)
    
    class Meta:
        model = Offer
        fields = [
            'uuid', 'interview', 'candidate', 'candidate_name', 'candidate_email',
            'company', 'company_name', 'job', 'job_title', 'role', 'salary_range',
            'start_date', 'expiry_date', 'status', 'message',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['uuid', 'created_at', 'updated_at']


class EmployerOfferCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating job offers
    """
    class Meta:
        model = Offer
        fields = [
            'interview', 'candidate', 'company', 'job',
            'role', 'salary_range', 'start_date', 'expiry_date', 'message'
        ]
    
    def validate_expiry_date(self, value):
        """Validate expiry date is in the future"""
        if value < timezone.now().date():
            raise serializers.ValidationError("Expiry date must be in the future.")
        return value


class ShortlistItemSerializer(serializers.Serializer):
    """
    Serializer for adding items to shortlist
    """
    candidate_uuid = serializers.UUIDField()
    notes = serializers.CharField(required=False, allow_blank=True, default='')


class ShortlistSerializer(serializers.Serializer):
    """
    Serializer for shortlist items
    """
    candidate = EmployerCandidateListSerializer()
    notes = serializers.CharField()
    added_at = serializers.DateTimeField()


class EmployerAnalyticsSerializer(serializers.Serializer):
    """
    Serializer for employer booth analytics
    """
    total_visits = serializers.IntegerField()
    unique_visitors = serializers.IntegerField()
    cv_drops = serializers.IntegerField()
    applications = serializers.IntegerField()
    meetings_scheduled = serializers.IntegerField()
    interviews_conducted = serializers.IntegerField()
    offers_sent = serializers.IntegerField()
    avg_candidate_rating = serializers.FloatField(allow_null=True)
    top_universities = serializers.ListField()
    top_majors = serializers.ListField()
    visit_trend = serializers.ListField()
    peak_hours = serializers.ListField()