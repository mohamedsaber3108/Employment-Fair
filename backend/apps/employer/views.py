"""
Employer App Views - Views for employer/recruiter functionality
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.db.models import Count, Avg, Q
from django.shortcuts import get_object_or_404
from django.core.cache import cache

from backend.apps.core.permissions import IsEmployer, IsEmployerOrOrganizer, IsActiveUser
from backend.apps.core.pagination import StandardPagination
from backend.apps.core.renderers import StandardJSONRenderer
from backend.apps.companies.models import Company, Booth, Job, Recruiter
from backend.apps.candidates.models import (
    CandidateProfile, Application, Meeting, Connection,
    Interview, Offer
)
from backend.apps.events.models import Event
from backend.apps.notifications.models import Notification

from .serializers import (
    EmployerBoothSerializer,
    EmployerJobSerializer, EmployerJobCreateSerializer,
    EmployerCandidateListSerializer, EmployerCandidateDetailSerializer,
    EmployerApplicationSerializer, EmployerApplicationUpdateSerializer,
    EmployerMeetingSerializer, EmployerMeetingCreateSerializer,
    EmployerInterviewSerializer, EmployerInterviewCreateSerializer,
    EmployerOfferSerializer, EmployerOfferCreateSerializer,
    ShortlistItemSerializer, ShortlistSerializer,
    EmployerAnalyticsSerializer
)


class EmployerBoothView(viewsets.ViewSet):
    """
    ViewSet for employer booth management
    """
    permission_classes = [IsAuthenticated, IsEmployer, IsActiveUser]
    pagination_class = StandardPagination
    
    def get_company(self, request):
        """Get the company for the current employer"""
        try:
            recruiter = Recruiter.objects.get(user=request.user)
            return recruiter.company
        except Recruiter.DoesNotExist:
            return None
    
    def list(self, request):
        """List all booths for the employer's company"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        booths = Booth.objects.filter(company=company).select_related('event', 'company')
        serializer = EmployerBoothSerializer(booths, many=True)
        return Response(serializer.data)
    
    def retrieve(self, request, pk=None):
        """Get a specific booth"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        booth = get_object_or_404(Booth, uuid=pk, company=company)
        serializer = EmployerBoothSerializer(booth)
        return Response(serializer.data)
    
    def partial_update(self, request, pk=None):
        """Update booth settings"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        booth = get_object_or_404(Booth, uuid=pk, company=company)
        serializer = EmployerBoothSerializer(booth, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def go_live(self, request, pk=None):
        """Open booth (mark as live)"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        booth = get_object_or_404(Booth, uuid=pk, company=company)
        booth.is_live = True
        booth.is_open = True
        booth.save(update_fields=['is_live', 'is_open'])
        
        serializer = EmployerBoothSerializer(booth)
        return Response({
            'message': 'Booth is now live',
            'data': serializer.data
        })
    
    @action(detail=True, methods=['post'])
    def close(self, request, pk=None):
        """Close booth"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        booth = get_object_or_404(Booth, uuid=pk, company=company)
        booth.is_live = False
        booth.is_open = False
        booth.save(update_fields=['is_live', 'is_open'])
        
        serializer = EmployerBoothSerializer(booth)
        return Response({
            'message': 'Booth is now closed',
            'data': serializer.data
        })


class EmployerJobViewSet(viewsets.ModelViewSet):
    """
    ViewSet for employer job management
    """
    permission_classes = [IsAuthenticated, IsEmployer, IsActiveUser]
    pagination_class = StandardPagination
    
    def get_company(self, request):
        """Get the company for the current employer"""
        try:
            recruiter = Recruiter.objects.get(user=request.user)
            return recruiter.company
        except Recruiter.DoesNotExist:
            return None
    
    def get_queryset(self):
        """Get jobs for the employer's company"""
        company = self.get_company(self.request)
        if not company:
            return Job.objects.none()
        return Job.objects.filter(company=company).select_related('event', 'company')
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return EmployerJobCreateSerializer
        return EmployerJobSerializer
    
    def perform_create(self, serializer):
        """Create a new job for the employer's company"""
        company = self.get_company(self.request)
        if not company:
            raise ValueError("No company associated with this employer account")
        serializer.save(company=company)


class EmployerCandidateViewSet(viewsets.ViewSet):
    """
    ViewSet for employer browsing candidates
    """
    permission_classes = [IsAuthenticated, IsEmployer, IsActiveUser]
    pagination_class = StandardPagination
    
    def get_company(self, request):
        """Get the company for the current employer"""
        try:
            recruiter = Recruiter.objects.get(user=request.user)
            return recruiter.company
        except Recruiter.DoesNotExist:
            return None
    
    def list(self, request):
        """Browse candidates with filters"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        queryset = CandidateProfile.objects.filter(
            is_public_profile=True
        ).select_related('user')
        
        # Apply filters
        university = request.query_params.get('university')
        if university:
            queryset = queryset.filter(university__icontains=university)
        
        major = request.query_params.get('major')
        if major:
            queryset = queryset.filter(major__icontains=major)
        
        skills = request.query_params.get('skills')
        if skills:
            queryset = queryset.filter(skills__contains=[skills])
        
        graduation_year = request.query_params.get('graduation_year')
        if graduation_year:
            queryset = queryset.filter(graduation_year=graduation_year)
        
        # Paginate
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request)
        serializer = EmployerCandidateListSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)
    
    def retrieve(self, request, pk=None):
        """View candidate profile"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        candidate = get_object_or_404(CandidateProfile, uuid=pk)
        
        # Check if candidate has blocked this company
        if company in candidate.blocked_companies.all():
            return Response(
                {'error': 'This candidate is not available'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = EmployerCandidateDetailSerializer(candidate)
        return Response(serializer.data)


class EmployerApplicationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for employer managing applications
    """
    permission_classes = [IsAuthenticated, IsEmployer, IsActiveUser]
    pagination_class = StandardPagination
    http_method_names = ['get', 'patch']
    
    def get_company(self, request):
        """Get the company for the current employer"""
        try:
            recruiter = Recruiter.objects.get(user=request.user)
            return recruiter.company
        except Recruiter.DoesNotExist:
            return None
    
    def get_queryset(self):
        """Get applications to the employer's company's jobs"""
        company = self.get_company(self.request)
        if not company:
            return Application.objects.none()
        return Application.objects.filter(
            company=company
        ).select_related(
            'candidate__user', 'job', 'event'
        ).order_by('-submitted_at')
    
    def get_serializer_class(self):
        if self.action in ['update', 'partial_update']:
            return EmployerApplicationUpdateSerializer
        return EmployerApplicationSerializer
    
    def partial_update(self, request, pk=None):
        """Update application status"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        application = get_object_or_404(Application, uuid=pk, company=company)
        serializer = EmployerApplicationUpdateSerializer(
            application, data=request.data, partial=True
        )
        
        if serializer.is_valid():
            new_status = serializer.validated_data.get('status')
            serializer.save(last_updated=timezone.now())
            
            # Send notification to candidate
            if new_status:
                Notification.objects.create(
                    user=application.candidate.user,
                    type='application_update',
                    title='Application Status Updated',
                    body=f'Your application for {application.job.title} has been updated to: {new_status}',
                    link=f'/candidate/applications/{application.uuid}'
                )
            
            return Response(EmployerApplicationSerializer(application).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class EmployerShortlistViewSet(viewsets.ViewSet):
    """
    ViewSet for employer shortlist management
    """
    permission_classes = [IsAuthenticated, IsEmployer, IsActiveUser]
    
    def get_company(self, request):
        """Get the company for the current employer"""
        try:
            recruiter = Recruiter.objects.get(user=request.user)
            return recruiter.company
        except Recruiter.DoesNotExist:
            return None
    
    def list(self, request):
        """View shortlist"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Get shortlist from cache or database
        cache_key = f'shortlist:{company.uuid}'
        shortlist = cache.get(cache_key, [])
        
        # Enrich with candidate data
        result = []
        for item in shortlist:
            try:
                candidate = CandidateProfile.objects.get(uuid=item['candidate_uuid'])
                result.append({
                    'candidate': EmployerCandidateListSerializer(candidate).data,
                    'notes': item.get('notes', ''),
                    'added_at': item.get('added_at')
                })
            except CandidateProfile.DoesNotExist:
                continue
        
        return Response(result)
    
    def create(self, request):
        """Add to shortlist"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        serializer = ShortlistItemSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        candidate_uuid = serializer.validated_data['candidate_uuid']
        notes = serializer.validated_data.get('notes', '')
        
        # Verify candidate exists
        try:
            candidate = CandidateProfile.objects.get(uuid=candidate_uuid)
        except CandidateProfile.DoesNotExist:
            return Response(
                {'error': 'Candidate not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Get or create shortlist
        cache_key = f'shortlist:{company.uuid}'
        shortlist = cache.get(cache_key, [])
        
        # Check if already in shortlist
        existing_uuids = [item['candidate_uuid'] for item in shortlist]
        if str(candidate_uuid) in existing_uuids:
            return Response(
                {'error': 'Candidate already in shortlist'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Add to shortlist
        shortlist.append({
            'candidate_uuid': str(candidate_uuid),
            'notes': notes,
            'added_at': timezone.now().isoformat()
        })
        
        # Save to cache (expires in 7 days)
        cache.set(cache_key, shortlist, timeout=60*60*24*7)
        
        return Response({
            'message': 'Candidate added to shortlist',
            'data': {
                'candidate_uuid': str(candidate_uuid),
                'notes': notes
            }
        }, status=status.HTTP_201_CREATED)
    
    def destroy(self, request, pk=None):
        """Remove from shortlist"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        cache_key = f'shortlist:{company.uuid}'
        shortlist = cache.get(cache_key, [])
        
        # Remove candidate from shortlist
        shortlist = [item for item in shortlist if item['candidate_uuid'] != pk]
        cache.set(cache_key, shortlist, timeout=60*60*24*7)
        
        return Response(status=status.HTTP_204_NO_CONTENT)


class EmployerMeetingViewSet(viewsets.ModelViewSet):
    """
    ViewSet for employer meetings
    """
    permission_classes = [IsAuthenticated, IsEmployer, IsActiveUser]
    pagination_class = StandardPagination
    
    def get_company(self, request):
        """Get the company for the current employer"""
        try:
            recruiter = Recruiter.objects.get(user=request.user)
            return recruiter.company
        except Recruiter.DoesNotExist:
            return None
    
    def get_queryset(self):
        """Get meetings for the employer's company"""
        company = self.get_company(self.request)
        if not company:
            return Meeting.objects.none()
        return Meeting.objects.filter(
            company=company
        ).select_related(
            'candidate__user', 'recruiter__user', 'event', 'booth'
        ).order_by('date', 'time')
    
    def get_serializer_class(self):
        if self.action in ['create']:
            return EmployerMeetingCreateSerializer
        return EmployerMeetingSerializer
    
    def perform_create(self, serializer):
        """Create a meeting slot"""
        company = self.get_company(self.request)
        if not company:
            raise ValueError("No company associated with this employer account")
        
        recruiter = Recruiter.objects.get(user=self.request.user)
        serializer.save(company=company, recruiter=recruiter)


class EmployerInterviewViewSet(viewsets.ModelViewSet):
    """
    ViewSet for employer interviews
    """
    permission_classes = [IsAuthenticated, IsEmployer, IsActiveUser]
    pagination_class = StandardPagination
    
    def get_company(self, request):
        """Get the company for the current employer"""
        try:
            recruiter = Recruiter.objects.get(user=request.user)
            return recruiter.company
        except Recruiter.DoesNotExist:
            return None
    
    def get_queryset(self):
        """Get interviews for the employer's company"""
        company = self.get_company(self.request)
        if not company:
            return Interview.objects.none()
        return Interview.objects.filter(
            company=company
        ).select_related(
            'candidate__user', 'job', 'application'
        ).order_by('-created_at')
    
    def get_serializer_class(self):
        if self.action in ['create']:
            return EmployerInterviewCreateSerializer
        return EmployerInterviewSerializer
    
    def perform_create(self, serializer):
        """Create an interview invitation"""
        company = self.get_company(self.request)
        if not company:
            raise ValueError("No company associated with this employer account")
        serializer.save(company=company)
    
    @action(detail=True, methods=['patch'])
    def update_outcome(self, request, pk=None):
        """Update interview outcome"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        interview = get_object_or_404(Interview, uuid=pk, company=company)
        
        outcome = request.data.get('outcome')
        if outcome not in ['offer', 'rejected', 'hold']:
            return Response(
                {'error': 'Invalid outcome value'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        interview.outcome = outcome
        interview.status = 'completed'
        interview.save(update_fields=['outcome', 'status'])
        
        # Send notification to candidate
        Notification.objects.create(
            user=interview.candidate.user,
            type='interview_update',
            title='Interview Status Updated',
            body=f'Your interview for {interview.job.title} has been updated.',
            link=f'/candidate/interviews/{interview.uuid}'
        )
        
        return Response(EmployerInterviewSerializer(interview).data)


class EmployerOfferViewSet(viewsets.ModelViewSet):
    """
    ViewSet for employer offers
    """
    permission_classes = [IsAuthenticated, IsEmployer, IsActiveUser]
    pagination_class = StandardPagination
    http_method_names = ['get', 'post']
    
    def get_company(self, request):
        """Get the company for the current employer"""
        try:
            recruiter = Recruiter.objects.get(user=request.user)
            return recruiter.company
        except Recruiter.DoesNotExist:
            return None
    
    def get_queryset(self):
        """Get offers sent by the employer's company"""
        company = self.get_company(self.request)
        if not company:
            return Offer.objects.none()
        return Offer.objects.filter(
            company=company
        ).select_related(
            'candidate__user', 'job', 'interview'
        ).order_by('-created_at')
    
    def get_serializer_class(self):
        if self.action in ['create']:
            return EmployerOfferCreateSerializer
        return EmployerOfferSerializer
    
    def perform_create(self, serializer):
        """Create a job offer"""
        company = self.get_company(self.request)
        if not company:
            raise ValueError("No company associated with this employer account")
        serializer.save(company=company)


class EmployerAnalyticsView(viewsets.ViewSet):
    """
    ViewSet for employer booth analytics
    """
    permission_classes = [IsAuthenticated, IsEmployer, IsActiveUser]
    
    def get_company(self, request):
        """Get the company for the current employer"""
        try:
            recruiter = Recruiter.objects.get(user=request.user)
            return recruiter.company
        except Recruiter.DoesNotExist:
            return None
    
    def list(self, request):
        """Get booth analytics"""
        company = self.get_company(request)
        if not company:
            return Response(
                {'error': 'No company associated with this employer account'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        event_id = request.query_params.get('event')
        if event_id:
            event = get_object_or_404(Event, uuid=event_id)
            booths = Booth.objects.filter(company=company, event=event)
        else:
            booths = Booth.objects.filter(company=company)
        
        # Aggregate metrics
        total_visits = sum(b.visit_count for b in booths)
        cv_drops = sum(b.cv_drop_count for b in booths)
        
        applications = Application.objects.filter(company=company).count()
        meetings = Meeting.objects.filter(company=company).count()
        interviews = Interview.objects.filter(company=company).count()
        offers = Offer.objects.filter(company=company).count()
        
        # Average rating
        avg_rating = Meeting.objects.filter(
            company=company,
            candidate_rating__isnull=False
        ).aggregate(avg=Avg('candidate_rating'))['avg']
        
        # Top universities
        top_universities = list(
            Application.objects.filter(company=company)
            .values('candidate__university')
            .annotate(count=Count('id'))
            .order_by('-count')[:5]
            .values_list('candidate__university', flat=True)
        )
        
        # Top majors
        top_majors = list(
            Application.objects.filter(company=company)
            .values('candidate__major')
            .annotate(count=Count('id'))
            .order_by('-count')[:5]
            .values_list('candidate__major', flat=True)
        )
        
        analytics_data = {
            'total_visits': total_visits,
            'unique_visitors': total_visits,  # Simplified
            'cv_drops': cv_drops,
            'applications': applications,
            'meetings_scheduled': meetings,
            'interviews_conducted': interviews,
            'offers_sent': offers,
            'avg_candidate_rating': round(avg_rating, 2) if avg_rating else None,
            'top_universities': top_universities,
            'top_majors': top_majors,
            'visit_trend': [],  # Would need time-series data
            'peak_hours': [],  # Would need time-series data
        }
        
        serializer = EmployerAnalyticsSerializer(analytics_data)
        return Response(serializer.data)