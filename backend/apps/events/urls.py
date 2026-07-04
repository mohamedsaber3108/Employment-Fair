"""
URL Configuration for Events API
"""
from django.urls import path
from .views import (
    EventListView, EventDetailView,
    SessionListView, SessionDetailView, SessionBySlugDetailView,
    SpeakerListView, SpeakerDetailView
)

app_name = 'events'

urlpatterns = [
    # Events
    path('', EventListView.as_view(), name='event-list'),
    path('<slug:slug>/', EventDetailView.as_view(), name='event-detail'),
    
    # Sessions by event UUID
    path('<uuid:event_id>/sessions/', SessionListView.as_view(), name='session-list'),
    path('sessions/<uuid:uuid>/', SessionDetailView.as_view(), name='session-detail'),
    
    # Sessions by event slug
    path('<slug:event_slug>/sessions/<uuid:session_uuid>/', SessionBySlugDetailView.as_view(), name='session-by-event'),
    
    # Speakers
    path('<uuid:event_id>/speakers/', SpeakerListView.as_view(), name='speaker-list'),
    path('speakers/<uuid:uuid>/', SpeakerDetailView.as_view(), name='speaker-detail'),
]