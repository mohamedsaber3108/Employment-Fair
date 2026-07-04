"""
URL Configuration for AI Matching API
"""
from django.urls import path
from .views import (
    JobMatchingView,
    CompanyMatchingView,
    JobMatchDetailView,
    SkillGapAnalysisView,
    ExtractSkillsView
)

app_name = 'matching'

urlpatterns = [
    # Job matching
    path('jobs/', JobMatchingView.as_view(), name='job-matching'),
    path('jobs/<uuid:job_uuid>/', JobMatchDetailView.as_view(), name='job-match-detail'),
    
    # Company matching
    path('companies/', CompanyMatchingView.as_view(), name='company-matching'),
    
    # Skill analysis
    path('skill-gap/', SkillGapAnalysisView.as_view(), name='skill-gap-analysis'),
    
    # Resume parsing
    path('extract-skills/', ExtractSkillsView.as_view(), name='extract-skills'),
]
