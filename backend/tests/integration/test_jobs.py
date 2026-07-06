import pytest
from django.urls import reverse
from rest_framework import status
from tests.factories import JobFactory, CompanyFactory, EventFactory

@pytest.mark.integration
class TestJobsAPI:
    """Test Jobs API endpoints"""
    
    @pytest.fixture
    def sample_jobs(self, db):
        """Create sample jobs"""
        company = CompanyFactory()
        event = EventFactory()
        jobs = [
            JobFactory(company=company, event=event, status='active')
            for _ in range(5)
        ]
        return jobs
    
    def test_list_jobs(self, api_client, sample_jobs):
        """Test listing jobs"""
        url = reverse('companies:job-list')
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['success'] is True
        assert len(response.data['data']['results']) == 5
    
    def test_get_job_detail(self, api_client, sample_jobs):
        """Test getting job details"""
        job = sample_jobs[0]
        url = reverse('companies:job-detail', kwargs={'uuid': str(job.uuid)})
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['success'] is True
        assert response.data['data']['title'] == job.title