"""
Views for AI Matching API
"""
from rest_framework import views, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from backend.apps.core.permissions import IsCandidate
from backend.apps.companies.models import Job, Company
from backend.apps.companies.serializers import JobListSerializer, CompanyListSerializer
from backend.apps.candidates.models import CandidateProfile
from backend.apps.matching.services.ai_service import ai_service


@extend_schema(tags=['AI Matching'])
class JobMatchingView(views.APIView):
    """
    Get AI-powered job matches for the current candidate.
    Analyzes candidate profile against all active jobs and returns
    ranked matches with scores and recommendations.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    
    def get(self, request):
        """Calculate matches between candidate and all active jobs."""
        try:
            profile = request.user.candidate_profile
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': None
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Get all active jobs with related company data
        jobs = Job.objects.filter(
            status='active'
        ).select_related('company')[:50]
        
        # Calculate match scores
        matches = []
        for job in jobs:
            match_result = ai_service.match_candidate_to_job(
                candidate={
                    'skills': profile.skills or [],
                    'major': profile.major,
                    'graduation_year': profile.graduation_year,
                    'career_goals': profile.career_goals or [],
                    'preferred_job_types': profile.preferred_job_type or [],
                    'preferred_industries': profile.preferred_industries or []
                },
                job={
                    'title': job.title,
                    'skills': job.skills or [],
                    'seniority': job.seniority,
                    'industry': job.company.industry,
                    'type': job.type,
                    'location': job.location
                }
            )
            
            matches.append({
                'job': JobListSerializer(job).data,
                'match_score': match_result.get('overall_score', 0),
                'breakdown': match_result.get('breakdown', {}),
                'matching_skills': match_result.get('matching_skills', []),
                'missing_skills': match_result.get('missing_skills', []),
                'recommendation': match_result.get('recommendation', '')
            })
        
        # Sort by match score
        matches.sort(key=lambda x: x['match_score'], reverse=True)
        
        return Response({
            'success': True,
            'data': {
                'matches': matches[:20],  # Top 20 matches
                'total_jobs_analyzed': len(jobs)
            },
            'message': 'Matches calculated successfully',
            'errors': None
        })


@extend_schema(tags=['AI Matching'])
class CompanyMatchingView(views.APIView):
    """
    Get AI-powered company matches for the current candidate.
    Analyzes candidate profile against all active companies and returns
    ranked matches with reasoning.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    
    def get(self, request):
        """Calculate matches between candidate and companies."""
        try:
            profile = request.user.candidate_profile
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': None
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Get all active companies
        companies = Company.objects.filter(approval_status='active')[:30]
        
        # Calculate match scores
        matches = []
        for company in companies:
            company_jobs = Job.objects.filter(company=company, status='active')
            
            match_result = ai_service.match_candidate_to_company(
                candidate={
                    'skills': profile.skills or [],
                    'career_goals': profile.career_goals or [],
                    'preferred_industries': profile.preferred_industries or []
                },
                company={
                    'name': company.name,
                    'industry': company.industry,
                    'size': company.size
                },
                company_jobs=list(company_jobs.values('title', 'skills', 'seniority', 'type', 'location'))
            )
            
            matches.append({
                'company': CompanyListSerializer(company).data,
                'match_score': match_result.get('overall_score', 0),
                'reasoning': match_result.get('reasoning', ''),
                'open_positions_count': company_jobs.count()
            })
        
        # Sort by match score
        matches.sort(key=lambda x: x['match_score'], reverse=True)
        
        return Response({
            'success': True,
            'data': {
                'matches': matches[:15],  # Top 15 matches
                'total_companies_analyzed': len(companies)
            },
            'message': 'Company matches calculated successfully',
            'errors': None
        })


@extend_schema(tags=['AI Matching'])
class JobMatchDetailView(views.APIView):
    """
    Get detailed AI match analysis for a specific job.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    
    def get(self, request, job_uuid):
        """Get detailed match analysis for a specific job."""
        try:
            profile = request.user.candidate_profile
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': None
            }, status=status.HTTP_404_NOT_FOUND)
        
        try:
            job = Job.objects.get(uuid=job_uuid, status='active')
        except Job.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Job not found',
                'errors': None
            }, status=status.HTTP_404_NOT_FOUND)
        
        match_result = ai_service.match_candidate_to_job(
            candidate={
                'skills': profile.skills or [],
                'major': profile.major,
                'graduation_year': profile.graduation_year,
                'career_goals': profile.career_goals or [],
                'preferred_job_types': profile.preferred_job_type or [],
                'preferred_industries': profile.preferred_industries or []
            },
            job={
                'title': job.title,
                'skills': job.skills or [],
                'seniority': job.seniority,
                'industry': job.company.industry,
                'type': job.type,
                'location': job.location
            }
        )
        
        return Response({
            'success': True,
            'data': {
                'job': JobListSerializer(job).data,
                'match_score': match_result.get('overall_score', 0),
                'breakdown': match_result.get('breakdown', {}),
                'matching_skills': match_result.get('matching_skills', []),
                'missing_skills': match_result.get('missing_skills', []),
                'recommendation': match_result.get('recommendation', ''),
                'improvement_suggestions': match_result.get('improvement_suggestions', [])
            },
            'message': 'Match analysis completed',
            'errors': None
        })


@extend_schema(tags=['AI Matching'])
class SkillGapAnalysisView(views.APIView):
    """
    Analyze skill gaps between candidate profile and target job categories.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    
    def get(self, request):
        """Get skill gap analysis for the candidate."""
        try:
            profile = request.user.candidate_profile
        except CandidateProfile.DoesNotExist:
            return Response({
                'success': False,
                'data': None,
                'message': 'Candidate profile not found',
                'errors': None
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Get common skills from active jobs in candidate's preferred industries
        target_jobs = Job.objects.filter(
            status='active',
            company__industry__in=profile.preferred_industries
        )[:100]
        
        # Collect all required skills
        all_required_skills = set()
        for job in target_jobs:
            if job.skills:
                all_required_skills.update(job.skills)
        
        # Find skill gaps
        candidate_skills = set(profile.skills) if profile.skills else set()
        missing_skills = all_required_skills - candidate_skills
        matching_skills = all_required_skills & candidate_skills
        
        return Response({
            'success': True,
            'data': {
                'current_skills': list(candidate_skills),
                'matching_skills': list(matching_skills),
                'missing_skills': list(missing_skills),
                'skill_match_percentage': round(
                    len(matching_skills) / len(all_required_skills) * 100
                ) if all_required_skills else 0,
                'total_jobs_analyzed': target_jobs.count(),
                'recommendations': [
                    f"Consider learning: {', '.join(list(missing_skills)[:5])}"
                ] if missing_skills else []
            },
            'message': 'Skill gap analysis completed',
            'errors': None
        })


@extend_schema(tags=['AI Matching'])
class ExtractSkillsView(views.APIView):
    """
    Extract skills from resume text using AI.
    Used for auto-tagging candidate profiles.
    """
    permission_classes = [IsAuthenticated, IsCandidate]
    
    def post(self, request):
        """Extract skills from provided text."""
        text = request.data.get('text', '')
        
        if not text:
            return Response({
                'success': False,
                'data': None,
                'message': 'Text is required',
                'errors': {'text': 'This field is required'}
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Extract skills using AI
        skills = ai_service.extract_skills_from_text(text)
        
        return Response({
            'success': True,
            'data': {'skills': skills},
            'message': 'Skills extracted successfully',
            'errors': None
        })
