"""
Admin Panel Views - Views for platform administration
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.db.models import Count, Avg, Q
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model

from backend.apps.core.permissions import IsOrganizerOrOwner, IsOrganizer, IsOwner
from backend.apps.core.pagination import StandardPagination
from backend.apps.events.models import Event
from backend.apps.companies.models import Company, Booth
from backend.apps.candidates.models import CandidateProfile, Application
from backend.apps.notifications.models import CheckIn

from .serializers import (
    AdminEventSerializer, AdminEventCreateSerializer,
    AdminCompanySerializer,
    AdminCheckInSerializer, AdminCheckInCreateSerializer,
    AdminCheckInStatsSerializer,
    AdminAnalyticsSerializer
)

User = get_user_model()


class AdminEventViewSet(viewsets.ModelViewSet):
    """
    ViewSet for admin event management
    """
    permission_classes = [IsAuthenticated, IsOrganizerOrOwner]
    pagination_class = StandardPagination
    queryset = Event.objects.all().order_by('-created_at')
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return AdminEventCreateSerializer
        return AdminEventSerializer
    
    def get_queryset(self):
        queryset = Event.objects.all().order_by('-created_at')
        
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by date range
        date_from = self.request.query_params.get('date_from')
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        
        date_to = self.request.query_params.get('date_to')
        if date_to:
            queryset = queryset.filter(date__lte=date_to)
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def publish(self, request, pk=None):
        """Publish event"""
        event = self.get_object()
        event.status = 'published'
        event.save(update_fields=['status'])
        return Response({
            'message': 'Event published successfully',
            'data': AdminEventSerializer(event).data
        })
    
    @action(detail=True, methods=['post'])
    def go_live(self, request, pk=None):
        """Set event to live"""
        event = self.get_object()
        event.status = 'live'
        event.save(update_fields=['status'])
        return Response({
            'message': 'Event is now live',
            'data': AdminEventSerializer(event).data
        })
    
    @action(detail=True, methods=['post'])
    def end(self, request, pk=None):
        """End event"""
        event = self.get_object()
        event.status = 'ended'
        event.save(update_fields=['status'])
        return Response({
            'message': 'Event has ended',
            'data': AdminEventSerializer(event).data
        })


class AdminCompanyViewSet(viewsets.ModelViewSet):
    """
    ViewSet for admin company management
    """
    permission_classes = [IsAuthenticated, IsOrganizerOrOwner]
    pagination_class = StandardPagination
    serializer_class = AdminCompanySerializer
    queryset = Company.objects.all().order_by('-created_at')
    
    def get_queryset(self):
        queryset = Company.objects.all().order_by('-created_at')
        
        # Filter by approval status
        approval_status = self.request.query_params.get('approval_status')
        if approval_status:
            queryset = queryset.filter(approval_status=approval_status)
        
        # Filter by industry
        industry = self.request.query_params.get('industry')
        if industry:
            queryset = queryset.filter(industry__icontains=industry)
        
        # Filter by featured
        featured = self.request.query_params.get('featured')
        if featured:
            queryset = queryset.filter(featured=featured.lower() == 'true')
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Approve company"""
        company = self.get_object()
        company.approval_status = 'approved'
        company.approved_at = timezone.now()
        company.save(update_fields=['approval_status', 'approved_at'])
        return Response({
            'message': 'Company approved successfully',
            'data': AdminCompanySerializer(company).data
        })
    
    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        """Reject company"""
        company = self.get_object()
        company.approval_status = 'rejected'
        company.save(update_fields=['approval_status'])
        return Response({
            'message': 'Company rejected',
            'data': AdminCompanySerializer(company).data
        })


class AdminCheckInViewset(viewsets.ModelViewSet):
    """
    ViewSet for admin check-in management
    """
    permission_classes = [IsAuthenticated, IsOrganizerOrOwner]
    pagination_class = StandardPagination
    queryset = CheckIn.objects.all().order_by('-checked_in_at')
    
    def get_serializer_class(self):
        if self.action in ['create']:
            return AdminCheckInCreateSerializer
        return AdminCheckInSerializer
    
    def get_queryset(self):
        queryset = CheckIn.objects.all().order_by('-checked_in_at')
        
        # Filter by event
        event_id = self.request.query_params.get('event')
        if event_id:
            queryset = queryset.filter(event__uuid=event_id)
        
        # Filter by method
        method = self.request.query_params.get('method')
        if method:
            queryset = queryset.filter(method=method)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get check-in statistics"""
        event_id = request.query_params.get('event')
        
        queryset = self.get_queryset()
        if event_id:
            queryset = queryset.filter(event__uuid=event_id)
        
        total_checkins = queryset.count()
        
        # By method
        by_method = dict(
            queryset.values('method')
            .annotate(count=Count('id'))
            .values_list('method', 'count')
        )
        
        # By badge tier
        by_badge_tier = dict(
            queryset.values('badge_tier')
            .annotate(count=Count('id'))
            .values_list('badge_tier', 'count')
        )
        
        # Hourly distribution (last 24 hours)
        last_24h = timezone.now() - timezone.timedelta(hours=24)
        hourly_distribution = list(
            queryset.filter(checked_in_at__gte=last_24h)
            .extra({'hour': "strftime('%%H', checked_in_at)"})
            .values('hour')
            .annotate(count=Count('id'))
            .order_by('hour')
            .values('hour', 'count')
        )
        
        # Recent check-ins
        recent_checkins = list(
            queryset[:10]
            .values('uuid', 'user__email', 'event__title', 'method', 'checked_in_at')
        )
        
        stats_data = {
            'total_checkins': total_checkins,
            'by_method': by_method,
            'by_badge_tier': by_badge_tier,
            'hourly_distribution': hourly_distribution,
            'recent_checkins': recent_checkins
        }
        
        serializer = AdminCheckInStatsSerializer(stats_data)
        return Response(serializer.data)


class AdminAnalyticsView(viewsets.ViewSet):
    """
    ViewSet for platform-wide analytics
    """
    permission_classes = [IsAuthenticated, IsOrganizerOrOwner]
    
    def list(self, request):
        """Get platform-wide analytics"""
        # User counts
        total_users = User.objects.count()
        total_candidates = User.objects.filter(role='candidate').count()
        total_employers = User.objects.filter(role='employer').count()
        
        # Entity counts
        total_companies = Company.objects.count()
        total_events = Event.objects.count()
        total_jobs = Company.objects.annotate(
            job_count=Count('jobs')
        ).aggregate(total=Count('jobs'))['total'] or 0
        
        # Application counts
        total_applications = Application.objects.count()
        
        # Active events
        active_events = Event.objects.filter(status='live').count()
        
        # Pending companies
        pending_companies = Company.objects.filter(approval_status='pending').count()
        
        # Users by role
        users_by_role = dict(
            User.objects.values('role')
            .annotate(count=Count('id'))
            .values_list('role', 'count')
        )
        
        # Top universities
        top_universities = list(
            CandidateProfile.objects.values('university')
            .annotate(count=Count('id'))
            .order_by('-count')[:10]
            .values_list('university', flat=True)
        )
        
        # Top industries
        top_industries = list(
            Company.objects.values('industry')
            .annotate(count=Count('id'))
            .order_by('-count')[:10]
            .values_list('industry', flat=True)
        )
        
        # Registration trend (last 30 days)
        thirty_days_ago = timezone.now() - timezone.timedelta(days=30)
        registrations_trend = list(
            User.objects.filter(created_at__gte=thirty_days_ago)
            .extra({'date': "date(created_at)"})
            .values('date')
            .annotate(count=Count('id'))
            .order_by('date')
            .values('date', 'count')
        )
        
        # Applications trend (last 30 days)
        applications_trend = list(
            Application.objects.filter(submitted_at__gte=thirty_days_ago)
            .extra({'date': "date(submitted_at)"})
            .values('date')
            .annotate(count=Count('id'))
            .order_by('date')
            .values('date', 'count')
        )
        
        analytics_data = {
            'total_users': total_users,
            'total_candidates': total_candidates,
            'total_employers': total_employers,
            'total_companies': total_companies,
            'total_events': total_events,
            'total_jobs': total_jobs,
            'total_applications': total_applications,
            'active_events': active_events,
            'pending_companies': pending_companies,
            'users_by_role': users_by_role,
            'registrations_trend': registrations_trend,
            'applications_trend': applications_trend,
            'top_universities': top_universities,
            'top_industries': top_industries,
        }
        
        serializer = AdminAnalyticsSerializer(analytics_data)
        return Response(serializer.data)