import pytest
from django.urls import reverse
from rest_framework import status

@pytest.mark.integration
class TestAuthenticationFlow:
    """Test complete authentication flow"""
    
    def test_register_success(self, api_client, user_data):
        """Test successful registration"""
        user_data['password_confirm'] = user_data['password']
        url = reverse('auth:register')
        response = api_client.post(url, user_data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data['success'] is True
        assert 'tokens' in response.data['data']
        assert 'user' in response.data['data']
    
    def test_login_success(self, api_client, candidate_user):
        """Test successful login"""
        url = reverse('auth:login')
        data = {
            'email': 'candidate@example.com',
            'password': 'TestPass123!'
        }
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['success'] is True
        assert 'tokens' in response.data['data']
    
    def test_login_invalid_credentials(self, api_client):
        """Test login with invalid credentials"""
        url = reverse('auth:login')
        data = {
            'email': 'wrong@example.com',
            'password': 'WrongPass123!'
        }
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert response.data['success'] is False
    
    def test_get_profile_authenticated(self, authenticated_client):
        """Test getting profile when authenticated"""
        url = reverse('users:current-user')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['success'] is True
    
    def test_get_profile_unauthenticated(self, api_client):
        """Test getting profile when not authenticated"""
        url = reverse('users:current-user')
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_401_UNAUTHORIZED