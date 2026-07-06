"""
Views for Companies & Jobs API
"""
from rest_framework import generics, filters
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema, OpenApiParameter
from .models import Company, Booth, Job, Recruiter
from .serializers import (
    CompanySerializer, CompanyListSerializer, CompanyDetailSerializer,
    BoothSerializer, BoothListSerializer,
    JobSerializer, JobListSerializer, JobDetailSerializer,
    RecruiterSerializer, RecruiterListSerializer
)


@extend_schema(tags=['Companies'])
class CompanyListView(generics.ListAPIView):
    """
    List all companies.
    Supports filtering by industry, size, sponsor tier, and search.
    """
    permission_classes = [AllowAny]
    serializer_class = CompanyListSerializer
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter
    ]
    filterset_fields = ['industry', 'size', 'sponsor_tier', 'featured', 'approval_status']
    search_fields = ['name', 'industry', 'about', 'location']
    ordering_fields = ['name', 'created_at', 'open_roles']
    ordering = ['-featured', 'name']
    
    def get_queryset(self):
        return Company.objects.filter(approval_status='active')


@extend_schema(tags=['Companies'])
class CompanyDetailView(generics.RetrieveAPIView):
    """
    Get company details by UUID.
    Returns full company information with active jobs count.
    """
    permission_classes = [AllowAny]
    serializer_class = CompanyDetailSerializer
    queryset = Company.objects.filter(approval_status='active')
    lookup_field = 'uuid'
    lookup_url_kwarg = 'uuid'


@extend_schema(tags=['Companies'])
class CompanyJobsView(generics.ListAPIView):
    """
    List jobs for a specific company.
    """
    permission_classes = [AllowAny]
    serializer_class = JobListSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['type', 'seniority', 'status']
    ordering_fields = ['created_at', 'deadline']
    ordering = ['-featured', '-created_at']
    
    def get_queryset(self):
        company_uuid = self.kwargs.get('company_uuid')
        return Job.objects.filter(
            company__uuid=company_uuid,
            status='active'
        ).select_related('company')


@extend_schema(tags=['Booths'])
class BoothListView(generics.ListAPIView):
    """
    List booths for an event.
    Supports filtering by tier, live status, and open status.
    """
    permission_classes = [AllowAny]
    serializer_class = BoothListSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['tier', 'is_live', 'is_open']
    
    def get_queryset(self):
        event_id = self.kwargs.get('event_id')
        return Booth.objects.filter(
            event__uuid=event_id
        ).select_related('company', 'event')


@extend_schema(tags=['Booths'])
class BoothDetailView(generics.RetrieveAPIView):
    """
    Get booth details by UUID.
    Returns full booth information with company details.
    """
    permission_classes = [AllowAny]
    serializer_class = BoothSerializer
    queryset = Booth.objects.all().select_related('company', 'event')
    lookup_field = 'uuid'
    lookup_url_kwarg = 'uuid'


@extend_schema(tags=['Jobs'])
class JobListView(generics.ListAPIView):
    """
    List all active jobs.
    Supports filtering by type, seniority, industry, and search.
    """
    permission_classes = [AllowAny]
    serializer_class = JobListSerializer
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter
    ]
    filterset_fields = ['type', 'seniority', 'status', 'featured', 'company__industry']
    search_fields = ['title', 'description', 'skills', 'company__name']
    ordering_fields = ['created_at', 'deadline']
    ordering = ['-featured', '-created_at']
    
    def get_queryset(self):
        queryset = Job.objects.filter(status='active').select_related('company')
        
        # Filter by event if provided
        event_id = self.request.query_params.get('event_id')
        if event_id:
            queryset = queryset.filter(event__uuid=event_id)
        
        # Filter by company if provided
        company_id = self.request.query_params.get('company_id')
        if company_id:
            queryset = queryset.filter(company__uuid=company_id)
        
        # Filter by skills (comma-separated)
        skills = self.request.query_params.get('skills')
        if skills:
            skill_list = [s.strip() for s in skills.split(',')]
            # Filter jobs that have any of the specified skills
            for skill in skill_list:
                queryset = queryset.filter(skills__icontains=skill)
        
        return queryset


@extend_schema(tags=['Jobs'])
class JobDetailView(generics.RetrieveAPIView):
    """
    Get job details by UUID.
    Returns full job information with company details.
    """
    permission_classes = [AllowAny]
    serializer_class = JobDetailSerializer
    queryset = Job.objects.filter(status='active').select_related('company', 'event')
    lookup_field = 'uuid'
    lookup_url_kwarg = 'uuid'


@extend_schema(tags=['Recruiters'])
class RecruiterListView(generics.ListAPIView):
    """
    List recruiters for a company.
    """
    permission_classes = [AllowAny]
    serializer_class = RecruiterListSerializer
    ordering = ['user__first_name']
    
    def get_queryset(self):
        company_uuid = self.kwargs.get('company_uuid')
        return Recruiter.objects.filter(
            company__uuid=company_uuid
        ).select_related('user', 'company')


@extend_schema(tags=['Recruiters'])
class RecruiterDetailView(generics.RetrieveAPIView):
    """
    Get recruiter details by UUID.
    """
    permission_classes = [AllowAny]
    serializer_class = RecruiterSerializer
    queryset = Recruiter.objects.all().select_related('user', 'company')
    lookup_field = 'uuid'
    lookup_url_kwarg = 'uuid'