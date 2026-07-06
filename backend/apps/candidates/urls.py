"""
URL Configuration for Candidates API
"""
from django.urls import path
from .views import (
    CandidateProfileView, CVUploadView,
    ApplicationListView, ApplicationDetailView,
    MeetingListView, MeetingDetailView,
    ConnectionListView, ConnectionDetailView,
    InterviewListView, InterviewDetailView,
    OfferListView, OfferDetailView,
    AchievementListView,
    SavedJobsListView, SavedCompaniesListView
)

app_name = 'candidates'

urlpatterns = [
    # Candidate profile
    path('me/', CandidateProfileView.as_view(), name='candidate-profile'),
    path('me/cv/', CVUploadView.as_view(), name='cv-upload'),
    
    # Applications
    path('me/applications/', ApplicationListView.as_view(), name='application-list'),
    path('me/applications/<uuid:uuid>/', ApplicationDetailView.as_view(), name='application-detail'),
    
    # Meetings
    path('me/meetings/', MeetingListView.as_view(), name='meeting-list'),
    path('me/meetings/<uuid:uuid>/', MeetingDetailView.as_view(), name='meeting-detail'),
    
    # Connections
    path('me/connections/', ConnectionListView.as_view(), name='connection-list'),
    path('me/connections/<uuid:uuid>/', ConnectionDetailView.as_view(), name='connection-detail'),
    
    # Interviews
    path('me/interviews/', InterviewListView.as_view(), name='interview-list'),
    path('me/interviews/<uuid:uuid>/', InterviewDetailView.as_view(), name='interview-detail'),
    
    # Offers
    path('me/offers/', OfferListView.as_view(), name='offer-list'),
    path('me/offers/<uuid:uuid>/', OfferDetailView.as_view(), name='offer-detail'),
    
    # Achievements
    path('me/achievements/', AchievementListView.as_view(), name='achievement-list'),
    
    # Saved items
    path('me/saved/jobs/', SavedJobsListView.as_view(), name='saved-jobs'),
    path('me/saved/companies/', SavedCompaniesListView.as_view(), name='saved-companies'),
]