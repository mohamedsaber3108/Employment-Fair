import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from apps.candidates.models import CandidateProfile
from apps.companies.models import Company
from apps.events.models import Event

User = get_user_model()

@pytest.fixture
def api_client():
    """API client fixture"""
    return APIClient()

@pytest.fixture
def user_data():
    """Sample user data"""
    return {
        'email': 'test@example.com',
        'password': 'TestPass123!',
        'first_name': 'Test',
        'last_name': 'User',
        'role': 'candidate'
    }

@pytest.fixture
def candidate_user(db):
    """Create candidate user"""
    user = User.objects.create_user(
        email='candidate@example.com',
        password='TestPass123!',
        first_name='Candidate',
        last_name='User',
        role='candidate',
        username='candidate@example.com'
    )
    return user

@pytest.fixture
def employer_user(db):
    """Create employer user"""
    user = User.objects.create_user(
        email='employer@example.com',
        password='TestPass123!',
        first_name='Employer',
        last_name='User',
        role='employer',
        username='employer@example.com'
    )
    return user

@pytest.fixture
def authenticated_client(api_client, candidate_user):
    """Authenticated API client"""
    api_client.force_authenticate(user=candidate_user)
    return api_client

@pytest.fixture
def sample_event(db):
    """Create sample event"""
    return Event.objects.create(
        title='Test Fair 2025',
        slug='test-fair-2025',
        edition=1,
        status='published',
        date='2025-03-15',
        end_date='2025-03-16',
        location='Cairo, Egypt',
        description='Test event'
    )

@pytest.fixture
def sample_company(db):
    """Create sample company"""
    return Company.objects.create(
        name='Test Company',
        industry='Technology',
        size='enterprise',
        location='Cairo, Egypt',
        about='Test company description',
        website='https://testcompany.com',
        approval_status='active'
    )