"""
Authentication URLs for Employment Fair Backend
"""
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from backend.apps.accounts.views import (
    RegisterView, LoginView, LogoutView,
    PasswordResetView, PasswordResetConfirmView
)

app_name = 'auth'

urlpatterns = [
    # Registration
    path('register/', RegisterView.as_view(), name='register'),
    
    # Login/Logout
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    
    # Token refresh
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Password reset
    path('password/reset/', PasswordResetView.as_view(), name='password-reset'),
    path('password/reset/confirm/', PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
]
