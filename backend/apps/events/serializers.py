"""
Serializers for Events API
"""
from rest_framework import serializers
from .models import Event, Session, Speaker


class SpeakerSerializer(serializers.ModelSerializer):
    """
    Serializer for Speaker model.
    """
    class Meta:
        model = Speaker
        fields = [
            'uuid', 'name', 'title', 'company', 'avatar',
            'bio', 'linkedin', 'created_at'
        ]
        read_only_fields = ['uuid', 'created_at']


class SessionSerializer(serializers.ModelSerializer):
    """
    Serializer for Session model.
    """
    speakers = SpeakerSerializer(many=True, read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Session
        fields = [
            'uuid', 'event', 'event_title', 'title', 'title_ar', 'type',
            'type_display', 'status', 'status_display', 'date', 'start_time',
            'end_time', 'description', 'room_location', 'capacity',
            'registered_count', 'waitlist_count', 'requires_ticket',
            'is_all_day', 'recording_url', 'sponsored_by', 'speakers',
            'created_at'
        ]
        read_only_fields = [
            'uuid', 'registered_count', 'waitlist_count', 'created_at'
        ]


class SessionListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for session list views.
    """
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    speakers_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Session
        fields = [
            'uuid', 'title', 'title_ar', 'type', 'type_display', 'status',
            'date', 'start_time', 'end_time', 'room_location', 'capacity',
            'registered_count', 'speakers_count', 'is_all_day'
        ]
    
    def get_speakers_count(self, obj):
        return obj.speakers.count()


class EventSerializer(serializers.ModelSerializer):
    """
    Full serializer for Event model.
    """
    sessions = SessionListSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Event
        fields = [
            'uuid', 'title', 'title_ar', 'slug', 'edition', 'status',
            'status_display', 'date', 'end_date', 'location', 'is_virtual',
            'is_hybrid', 'cover_image', 'description', 'primary_color',
            'logo_url', 'registration_open', 'registration_close_date',
            'max_capacity', 'companies_count', 'sessions_count',
            'registered_count', 'sessions', 'created_at'
        ]
        read_only_fields = [
            'uuid', 'companies_count', 'sessions_count',
            'registered_count', 'created_at'
        ]


class EventListSerializer(serializers.ModelSerializer):
    """
    Lighter serializer for event list views.
    """
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Event
        fields = [
            'uuid', 'title', 'title_ar', 'slug', 'edition', 'status',
            'status_display', 'date', 'end_date', 'location', 'cover_image',
            'is_virtual', 'is_hybrid', 'companies_count', 'sessions_count',
            'registered_count'
        ]


class EventDetailSerializer(serializers.ModelSerializer):
    """
    Detailed serializer for single event view.
    """
    sessions = SessionListSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    registration_status = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'uuid', 'title', 'title_ar', 'slug', 'edition', 'status',
            'status_display', 'date', 'end_date', 'location', 'is_virtual',
            'is_hybrid', 'cover_image', 'description', 'primary_color',
            'logo_url', 'registration_open', 'registration_close_date',
            'max_capacity', 'companies_count', 'sessions_count',
            'registered_count', 'registration_status', 'sessions', 'created_at'
        ]
        read_only_fields = [
            'uuid', 'companies_count', 'sessions_count',
            'registered_count', 'created_at'
        ]
    
    def get_registration_status(self, obj):
        """Get registration status."""
        if not obj.registration_open:
            return 'closed'
        if obj.registration_close_date and obj.registration_close_date < obj.date:
            return 'expired'
        if obj.max_capacity and obj.registered_count >= obj.max_capacity:
            return 'full'
        return 'open'


class SessionDetailSerializer(serializers.ModelSerializer):
    """
    Detailed serializer for single session view.
    """
    speakers = SpeakerSerializer(many=True, read_only=True)
    event = EventListSerializer(read_only=True)
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    available_seats = serializers.SerializerMethodField()
    
    class Meta:
        model = Session
        fields = [
            'uuid', 'event', 'title', 'title_ar', 'type', 'type_display',
            'status', 'status_display', 'date', 'start_time', 'end_time',
            'description', 'room_location', 'capacity', 'registered_count',
            'waitlist_count', 'available_seats', 'requires_ticket',
            'is_all_day', 'recording_url', 'sponsored_by', 'speakers',
            'created_at'
        ]
        read_only_fields = [
            'uuid', 'registered_count', 'waitlist_count', 'created_at'
        ]
    
    def get_available_seats(self, obj):
        """Calculate available seats."""
        if obj.capacity is None:
            return None
        return max(0, obj.capacity - obj.registered_count)