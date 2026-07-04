import pytest
from django.contrib.auth import get_user_model

User = get_user_model()

@pytest.mark.unit
class TestUserModel:
    """Test User model"""
    
    def test_create_user(self, db):
        """Test creating a user"""
        user = User.objects.create_user(
            email='test@example.com',
            password='testpass123',
            first_name='Test',
            last_name='User',
            role='candidate'
        )
        
        assert user.email == 'test@example.com'
        assert user.check_password('testpass123')
        assert user.role == 'candidate'
        assert user.is_active is True
        assert user.is_deleted is False
    
    def test_user_soft_delete(self, candidate_user):
        """Test soft delete functionality"""
        from django.utils import timezone
        
        candidate_user.is_deleted = True
        candidate_user.deleted_at = timezone.now()
        candidate_user.save()
        
        assert candidate_user.is_deleted is True
        assert candidate_user.deleted_at is not None