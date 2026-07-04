"""
Employer App Configuration
"""
from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _


class EmployerConfig(AppConfig):
    """
    Configuration for the Employer app.
    """
    name = 'backend.apps.employer'
    verbose_name = _('Employer Management')
    
    def ready(self):
        """
        Import signal handlers when app is ready.
        """
        try:
            import backend.apps.employer.signals  # noqa
        except ImportError:
            pass