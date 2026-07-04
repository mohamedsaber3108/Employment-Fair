"""
URL Configuration for Admin Panel API
"""
from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import (
    AdminEventViewSet,
    AdminCompanyViewSet,
    AdminCheckInViewset,
    AdminAnalyticsView
)

app_name = 'admin_panel'

# Create router for ViewSets
router = DefaultRouter()
router.register(r'events', AdminEventViewSet, basename='admin-events')
router.register(r'companies', AdminCompanyViewSet, basename='admin-companies')
router.register(r'checkin', AdminCheckInViewset, basename='admin-checkin')
router.register(r'analytics', AdminAnalyticsView, basename='admin-analytics')

urlpatterns = router.urls