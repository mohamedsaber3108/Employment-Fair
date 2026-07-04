"""
User Management URLs for Employment Fair Backend
"""
from django.urls import path
from backend.apps.accounts.views import (
    UserProfileView,
    ChangePasswordView,
    AvatarUploadView
)

app_name = 'users'

urlpatterns = [
    # Current user profile
    path('me/', UserProfileView.as_view(), name='current-user'),
    path('me/change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('me/avatar/', AvatarUploadView.as_view(), name='avatar-upload'),
]