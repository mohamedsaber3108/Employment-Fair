"""
Admin Panel App Configuration
"""
from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _


class AdminPanelConfig(AppConfig):
    """
    Configuration for the Admin Panel app.
    """
    name = 'backend.apps.admin_panel'
    verbose_name = _('Admin Panel')