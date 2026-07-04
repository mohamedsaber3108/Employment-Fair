"""
Admin Panel Serializers - Serializers for platform administration
"""
from rest_framework import serializers
from django.utils import timezone
from django.contrib.auth import get_user_model

from backend.apps.events.models import Event
from backend.apps.companies.models import Company, Booth
from backend.apps.candidates.models import CandidateProfile, Application
from backend.apps.notifications.models import CheckIn

User = get_user_model()


class AdminEventSerializer(serializers.ModelSerializer):
    """
    Serializer for admin event management
    """
    companies_count = serializers.SerializerMethodField()
    registered_count = serializers.SerializerMethodField()
    checkins_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'uuid', 'title', 'edition', 'slug', 'status',
            'date', 'end_date', 'location', 'capacity',
            'companies_count', 'registered_count', 'checkins_count',
            'is_virtual', 'is_hybrid', 'description',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['uuid', 'slug', 'created_at', 'updated_at']
    
    def get_companies_count(self, obj):
        return obj.companies.count()
    
    def get_registered_count(self, obj):
        return obj.attendees.count()
    
    def get_checkins_count(self, obj):
        return obj.check_ins.count()


class AdminEventCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating events
    """
    class Meta:
        model = Event
        fields = [
            'title', 'edition', 'date', 'end_date', 'location',
            'capacity', 'is_virtual', 'is_hybrid', 'description',
            'description_ar', 'banner_image', 'logo'
        ]
    
    def validate(self, data):
        """Validate event data"""
        if data.get('end_date') and data['end_date'] < data['date']:
            raise serializers.ValidationError({
                'end_date': 'End date must be after start date.'
            })
        return data


class AdminCompanySerializer(serializers.ModelSerializer):
    """
    Serializer for admin company management
    """
    jobs_count = serializers.SerializerMethodField()
    recruiters_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Company
        fields = [
            'uuid', 'name', 'name_ar', 'logo', 'cover_image',
            'industry', 'size', 'location', 'website',
            'sponsor_tier', 'booth_tier', 'featured',
            'approval_status', 'jobs_count', 'recruiters_count',
            'open_roles', 'usam_editions_participated',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['uuid', 'created_at', 'updated_at']
    
    def get_jobs_count(self, obj):
        return obj.jobs.count()
    
    def get_recruiters_count(self, obj):
        return obj.recruiters.count()


class AdminCheckInSerializer(serializers.ModelSerializer):
    """
    Serializer for admin check-in management
    """
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    
    class Meta:
        model = CheckIn
        fields = [
            'uuid', 'user', 'user_name', 'user_email',
            'event', 'event_title', 'method', 'checked_in_at',
            'badge_tier', 'created_at', 'updated_at'
        ]
        read_only_fields = ['uuid', 'checked_in_at', 'created_at', 'updated_at']


class AdminCheckInCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating check-ins
    """
    class Meta:
        model = CheckIn
        fields = ['user', 'event', 'method', 'badge_tier']
    
    def validate(self, data):
        """Validate check-in data"""
        # Check if user already checked in to this event
        existing = CheckIn.objects.filter(
            user=data['user'],
            event=data['event']
        ).exists()
        if existing:
            raise serializers.ValidationError({
                'user': 'User already checked in to this event.'
            })
        return data


class AdminCheckInStatsSerializer(serializers.Serializer):
    """
    Serializer for check-in statistics
    """
    total_checkins = serializers.IntegerField()
    by_method = serializers.DictField()
    by_badge_tier = serializers.DictField()
    hourly_distribution = serializers.ListField()
    recent_checkins = serializers.ListField()


class AdminAnalyticsSerializer(serializers.Serializer):
    """
    Serializer for platform-wide analytics
    """
    total_users = serializers.IntegerField()
    total_candidates = serializers.IntegerField()
    total_employers = serializers.IntegerField()
    total_companies = serializers.IntegerField()
    total_events = serializers.IntegerField()
    total_jobs = serializers.IntegerField()
    total_applications = serializers.IntegerField()
    active_events = serializers.IntegerField()
    pending_companies = serializers.IntegerField()
    users_by_role = serializers.DictField()
    registrations_trend = serializers.ListField()
    applications_trend = serializers.ListField()
    top_universities = serializers.ListField()
    top_industries = serializers.ListField()