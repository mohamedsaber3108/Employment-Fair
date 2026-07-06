"""
URL Configuration for Companies API
"""
from django.urls import path
from .views import (
    CompanyListView, CompanyDetailView, CompanyJobsView,
    BoothListView, BoothDetailView,
    JobListView, JobDetailView,
    RecruiterListView, RecruiterDetailView
)

app_name = 'companies'

urlpatterns = [
    # Companies
    path('', CompanyListView.as_view(), name='company-list'),
    path('<uuid:uuid>/', CompanyDetailView.as_view(), name='company-detail'),
    path('<uuid:company_uuid>/jobs/', CompanyJobsView.as_view(), name='company-jobs'),
    
    # Booths (by event)
    path('events/<uuid:event_id>/booths/', BoothListView.as_view(), name='booth-list'),
    path('booths/<uuid:uuid>/', BoothDetailView.as_view(), name='booth-detail'),
    
    # Jobs
    path('jobs/', JobListView.as_view(), name='job-list'),
    path('jobs/<uuid:uuid>/', JobDetailView.as_view(), name='job-detail'),
    
    # Recruiters
    path('<uuid:company_uuid>/recruiters/', RecruiterListView.as_view(), name='recruiter-list'),
    path('recruiters/<uuid:uuid>/', RecruiterDetailView.as_view(), name='recruiter-detail'),
]