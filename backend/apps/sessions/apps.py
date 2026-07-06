"""
Sessions App Configuration
"""
from django.apps import AppConfig


class SessionsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'backend.apps.sessions'
    verbose_name = 'Sessions'