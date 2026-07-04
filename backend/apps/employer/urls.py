"""
URL Configuration for Employer API
"""
from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import (
    EmployerBoothView,
    EmployerJobViewSet,
    EmployerCandidateViewSet,
    EmployerApplicationViewSet,
    EmployerShortlistViewSet,
    EmployerMeetingViewSet,
    EmployerInterviewViewSet,
    EmployerOfferViewSet,
    EmployerAnalyticsView
)

app_name = 'employer'

# Create router for ViewSets
router = DefaultRouter()
router.register(r'jobs', EmployerJobViewSet, basename='employer-jobs')
router.register(r'candidates', EmployerCandidateViewSet, basename='employer-candidates')
router.register(r'applications', EmployerApplicationViewSet, basename='employer-applications')
router.register(r'shortlist', EmployerShortlistViewSet, basename='employer-shortlist')
router.register(r'meetings', EmployerMeetingViewSet, basename='employer-meetings')
router.register(r'interviews', EmployerInterviewViewSet, basename='employer-interviews')
router.register(r'offers', EmployerOfferViewSet, basename='employer-offers')
router.register(r'analytics', EmployerAnalyticsView, basename='employer-analytics')

urlpatterns = [
    # Booth management
    path('booth/', EmployerBoothView.as_view({'get': 'list'}), name='employer-booth-list'),
    path('booth/<uuid:pk>/', EmployerBoothView.as_view({
        'get': 'retrieve',
        'patch': 'partial_update'
    }), name='employer-booth-detail'),
    path('booth/<uuid:pk>/go-live/', EmployerBoothView.as_view({'post': 'go_live'}), name='employer-booth-go-live'),
    path('booth/<uuid:pk>/close/', EmployerBoothView.as_view({'post': 'close'}), name='employer-booth-close'),
]

# Add router URLs
urlpatterns += router.urls