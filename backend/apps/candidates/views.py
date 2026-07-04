"""
Views for Candidates API
"""
from rest_framework import generics, views, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from drf_spectacular.utils import extend_schema

from backend.apps.core.permissions import IsCandidate
from .models import (
    CandidateProfile, Application, Meeting, Connection,
    Interview, Offer, Achievement
)
from .serializers import (
    CandidateProfileSerializer, CandidateProfileUpdateSerializer,
    ApplicationSerializer, ApplicationCreateSerializer, ApplicationListSerializer,
    MeetingSerializer, MeetingListSerializer,
    ConnectionSerializer, ConnectionListSerializer,
    InterviewSerializer, InterviewListSerializer,
    OfferSerializer, OfferListSerializer,
    AchievementSerializer, CVUploadSerializer
)


@extend_schema(tags=['Candidate Profile'])
class CandidateProfileView(views.APIView):
    """
    Get and update current candidate profile.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    
    def get(self, request):
        """Get current candidate profile."""
        try:
            profile = request.user.candidate_profile
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': {'detail': 'Profile does not exist'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = CandidateProfileSerializer(profile)
        return Response({
            'success': True,
            'data': serializer.data,
            'message': 'Success',
            'errors': None
        })
    
    def patch(self, request):
        """Update candidate profile."""
        try:
            profile = request.user.candidate_profile
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': {'detail': 'Profile does not exist'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = CandidateProfileUpdateSerializer(
            profile,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        # Return full profile
        full_serializer = CandidateProfileSerializer(profile)
        return Response({
            'success': True,
            'data': full_serializer.data,
            'message': 'Profile updated successfully',
            'errors': None
        })


@extend_schema(tags=['Candidate Profile'])
class CVUploadView(views.APIView):
    """
    Upload CV for candidate profile.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    
    def post(self, request):
        """Upload CV file."""
        try:
            profile = request.user.candidate_profile
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': {'detail': 'Profile does not exist'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = CVUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        profile.cv_file = serializer.validated_data['cv_file']
        profile.cv_filename = serializer.validated_data['cv_file'].name
        profile.save()
        
        return Response({
            'success': True,
            'data': {
                'cv_file': profile.cv_file.url if profile.cv_file else None,
                'cv_filename': profile.cv_filename
            },
            'message': 'CV uploaded successfully',
            'errors': None
        })
    
    def delete(self, request):
        """Remove CV file."""
        try:
            profile = request.user.candidate_profile
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': {'detail': 'Profile does not exist'}
            }, status=status.HTTP_404_NOT_FOUND)
        
        profile.cv_file.delete(save=True)
        profile.cv_filename = ''
        profile.save()
        
        return Response({
            'success': True,
            'data': None,
            'message': 'CV removed successfully',
            'errors': None
        })


@extend_schema(tags=['Applications'])
class ApplicationListView(generics.ListCreateAPIView):
    """
    List and create applications for current candidate.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status', 'source']
    ordering_fields = ['submitted_at', 'last_updated']
    ordering = ['-submitted_at']

    def get_queryset(self):
        # Handle swagger/schema generation with fake requests
        if getattr(self, 'swagger_fake_view', False):
            return Application.objects.none()

        if not self.request.user.is_authenticated:
            return Application.objects.none()

        try:
            return Application.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('job', 'company', 'event').order_by('-submitted_at')
        except CandidateProfile.DoesNotExist:
            return Application.objects.none()
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ApplicationCreateSerializer
        return ApplicationListSerializer
    
    def perform_create(self, serializer):
        serializer.save(candidate=self.request.user.candidate_profile)
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        application = serializer.save()
        
        return Response({
            'success': True,
            'data': ApplicationSerializer(application).data,
            'message': 'Application submitted successfully',
            'errors': None
        }, status=status.HTTP_201_CREATED)


@extend_schema(tags=['Applications'])
class ApplicationDetailView(generics.RetrieveAPIView):
    """
    Get application details.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = ApplicationSerializer
    
    def get_queryset(self):
        return Application.objects.filter(
            candidate=self.request.user.candidate_profile
        ).select_related('job', 'company', 'event')


@extend_schema(tags=['Meetings'])
class MeetingListView(generics.ListCreateAPIView):
    """
    List and book meetings for current candidate.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status', 'type']
    ordering_fields = ['date', 'time']
    ordering = ['date', 'time']
    
    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Meeting.objects.none()
        if not self.request.user.is_authenticated:
            return Meeting.objects.none()
        try:
            return Meeting.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('recruiter', 'recruiter__user', 'company', 'event', 'booth')
        except CandidateProfile.DoesNotExist:
            return Meeting.objects.none()
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return MeetingSerializer
        return MeetingListSerializer
    
    def perform_create(self, serializer):
        serializer.save(candidate=self.request.user.candidate_profile)


@extend_schema(tags=['Meetings'])
class MeetingDetailView(generics.RetrieveAPIView):
    """
    Get meeting details.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = MeetingSerializer
    
    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Meeting.objects.none()
        if not self.request.user.is_authenticated:
            return Meeting.objects.none()
        try:
            return Meeting.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('recruiter', 'recruiter__user', 'company', 'event', 'booth')
        except CandidateProfile.DoesNotExist:
            return Meeting.objects.none()


@extend_schema(tags=['Connections'])
class ConnectionListView(generics.ListAPIView):
    """
    List connections for current candidate.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = ConnectionListSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status', 'source']
    ordering_fields = ['created_at']
    ordering = ['-created_at']
    
    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Connection.objects.none()
        if not self.request.user.is_authenticated:
            return Connection.objects.none()
        try:
            return Connection.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('company', 'recruiter', 'recruiter__user')
        except CandidateProfile.DoesNotExist:
            return Connection.objects.none()


@extend_schema(tags=['Connections'])
class ConnectionDetailView(generics.RetrieveAPIView):
    """
    Get connection details.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = ConnectionSerializer
    
    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Connection.objects.none()
        if not self.request.user.is_authenticated:
            return Connection.objects.none()
        try:
            return Connection.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('company', 'recruiter', 'recruiter__user')
        except CandidateProfile.DoesNotExist:
            return Connection.objects.none()


@extend_schema(tags=['Interviews'])
class InterviewListView(generics.ListAPIView):
    """
    List interviews for current candidate.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = InterviewListSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status', 'type']
    ordering_fields = ['created_at']
    ordering = ['-created_at']
    
    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Interview.objects.none()
        if not self.request.user.is_authenticated:
            return Interview.objects.none()
        try:
            return Interview.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('job', 'company', 'application')
        except CandidateProfile.DoesNotExist:
            return Interview.objects.none()


@extend_schema(tags=['Interviews'])
class InterviewDetailView(generics.RetrieveAPIView):
    """
    Get interview details.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = InterviewSerializer
    
    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Interview.objects.none()
        if not self.request.user.is_authenticated:
            return Interview.objects.none()
        try:
            return Interview.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('job', 'company', 'application')
        except CandidateProfile.DoesNotExist:
            return Interview.objects.none()


@extend_schema(tags=['Offers'])
class OfferListView(generics.ListAPIView):
    """
    List offers for current candidate.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = OfferListSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status']
    ordering_fields = ['created_at', 'expiry_date']
    ordering = ['-created_at']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Offer.objects.none()
        if not self.request.user.is_authenticated:
            return Offer.objects.none()
        try:
            return Offer.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('job', 'company', 'interview')
        except CandidateProfile.DoesNotExist:
            return Offer.objects.none()


@extend_schema(tags=['Offers'])
class OfferDetailView(generics.RetrieveAPIView):
    """
    Get offer details.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = OfferSerializer

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Offer.objects.none()
        if not self.request.user.is_authenticated:
            return Offer.objects.none()
        try:
            return Offer.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('job', 'company', 'interview')
        except CandidateProfile.DoesNotExist:
            return Offer.objects.none()


@extend_schema(tags=['Achievements'])
class AchievementListView(generics.ListAPIView):
    """
    List achievements for current candidate.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = AchievementSerializer
    ordering = ['-earned_at']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Achievement.objects.none()
        if not self.request.user.is_authenticated:
            return Achievement.objects.none()
        try:
            return Achievement.objects.filter(
                candidate=self.request.user.candidate_profile
            ).select_related('event')
        except CandidateProfile.DoesNotExist:
            return Achievement.objects.none()


@extend_schema(tags=['Saved Items'])
class SavedJobsListView(generics.ListAPIView):
    """
    List saved jobs for current candidate.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    serializer_class = None  # Will use job serializer
    
    def get(self, request):
        try:
            profile = request.user.candidate_profile
            from backend.apps.companies.serializers import JobListSerializer
            saved_jobs = profile.saved_jobs.filter(status='active')
            serializer = JobListSerializer(saved_jobs, many=True)
            return Response({
                'success': True,
                'data': serializer.data,
                'message': 'Success',
                'errors': None
            })
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': None
            }, status=status.HTTP_404_NOT_FOUND)


@extend_schema(tags=['Saved Items'])
class SavedCompaniesListView(views.APIView):
    """
    List saved companies for current candidate.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    
    def get(self, request):
        try:
            profile = request.user.candidate_profile
            from backend.apps.companies.serializers import CompanyListSerializer
            saved_companies = profile.saved_companies.filter(approval_status='active')
            serializer = CompanyListSerializer(saved_companies, many=True)
            return Response({
                'success': True,
                'data': serializer.data,
                'message': 'Success',
                'errors': None
            })
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': None
            }, status=status.HTTP_404_NOT_FOUND)