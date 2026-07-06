"""
Views for Events API
"""
from rest_framework import generics, filters
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiExample
from .models import Event, Session, Speaker
from .serializers import (
    EventSerializer, EventListSerializer, EventDetailSerializer,
    SessionSerializer, SessionListSerializer, SessionDetailSerializer,
    SpeakerSerializer
)


@extend_schema(tags=['Events'])
class EventListView(generics.ListAPIView):
    """
    List all events.
    Supports filtering by status, virtual/hybrid, and ordering.
    """
    permission_classes = [AllowAny]
    serializer_class = EventListSerializer
    queryset = Event.objects.all()
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status', 'is_virtual', 'is_hybrid', 'edition']
    ordering_fields = ['date', 'created_at', 'edition']
    ordering = ['-date']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by date range
        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)
        
        return queryset


@extend_schema(tags=['Events'])
class EventDetailView(generics.RetrieveAPIView):
    """
    Get event details by slug.
    Returns full event information with sessions preview.
    """
    permission_classes = [AllowAny]
    serializer_class = EventDetailSerializer
    queryset = Event.objects.all()
    lookup_field = 'slug'
    lookup_url_kwarg = 'slug'


@extend_schema(tags=['Sessions'])
class SessionListView(generics.ListAPIView):
    """
    List sessions for an event.
    Supports filtering by type, status, and date.
    """
    permission_classes = [AllowAny]
    serializer_class = SessionListSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['type', 'status', 'date']
    ordering_fields = ['date', 'start_time']
    ordering = ['date', 'start_time']
    
    def get_queryset(self):
        event_id = self.kwargs.get('event_id')
        return Session.objects.filter(
            event__uuid=event_id
        ).select_related('event').prefetch_related('speakers')


@extend_schema(tags=['Sessions'])
class SessionDetailView(generics.RetrieveAPIView):
    """
    Get session details by UUID.
    Returns full session information with speakers.
    """
    permission_classes = [AllowAny]
    serializer_class = SessionDetailSerializer
    queryset = Session.objects.all().select_related('event').prefetch_related('speakers')
    lookup_field = 'uuid'
    lookup_url_kwarg = 'uuid'


@extend_schema(tags=['Sessions'])
class SessionBySlugDetailView(generics.RetrieveAPIView):
    """
    Get session details by UUID for a specific event.
    """
    permission_classes = [AllowAny]
    serializer_class = SessionDetailSerializer
    lookup_field = 'uuid'
    lookup_url_kwarg = 'session_uuid'
    
    def get_queryset(self):
        event_slug = self.kwargs.get('event_slug')
        return Session.objects.filter(
            event__slug=event_slug
        ).select_related('event').prefetch_related('speakers')


@extend_schema(tags=['Speakers'])
class SpeakerListView(generics.ListAPIView):
    """
    List speakers for an event.
    """
    permission_classes = [AllowAny]
    serializer_class = SpeakerSerializer
    ordering = ['name']
    
    def get_queryset(self):
        event_id = self.kwargs.get('event_id')
        return Speaker.objects.filter(
            sessions__event__uuid=event_id
        ).distinct()


@extend_schema(tags=['Speakers'])
class SpeakerDetailView(generics.RetrieveAPIView):
    """
    Get speaker details by UUID.
    """
    permission_classes = [AllowAny]
    serializer_class = SpeakerSerializer
    queryset = Speaker.objects.all()
    lookup_field = 'uuid'
    lookup_url_kwarg = 'uuid'