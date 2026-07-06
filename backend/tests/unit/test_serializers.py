import pytest
from apps.accounts.serializers import RegisterSerializer, LoginSerializer

@pytest.mark.unit
class TestRegisterSerializer:
    """Test registration serializer"""
    
    def test_valid_registration_data(self, user_data):
        """Test valid registration data"""
        user_data['password_confirm'] = user_data['password']
        serializer = RegisterSerializer(data=user_data)
        assert serializer.is_valid()
    
    def test_password_mismatch(self, user_data):
        """Test password confirmation mismatch"""
        user_data['password_confirm'] = 'DifferentPass123!'
        serializer = RegisterSerializer(data=user_data)
        assert not serializer.is_valid()
        assert 'password' in serializer.errors
    
    def test_invalid_role(self, user_data):
        """Test invalid role"""
        user_data['password_confirm'] = user_data['password']
        user_data['role'] = 'invalid_role'
        serializer = RegisterSerializer(data=user_data)
        assert not serializer.is_valid()