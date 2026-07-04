"""
Candidates App Configuration
"""
from django.apps import AppConfig


class CandidatesConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'backend.apps.candidates'
    verbose_name = 'Candidates'