"""
URL Configuration for Employment Fair Backend
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)
from rest_framework.response import Response
from rest_framework.decorators import api_view


@api_view(['GET'])
def health_check(request):
    """
    Health check endpoint.
    Returns system status and database connectivity.
    """
    from django.db import connection
    
    try:
        connection.ensure_connection()
        db_status = 'healthy'
    except Exception as e:
        db_status = f'unhealthy: {str(e)}'
    
    return Response({
        'status': 'healthy',
        'database': db_status,
        'version': '1.0.0'
    })


urlpatterns = [
    # Admin
    path(settings.ADMIN_URL, admin.site.urls),
    
    # Health check
    path('health/', health_check, name='health-check'),
    
    # API Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    
    # API v1 endpoints
    path('api/v1/auth/', include('backend.apps.accounts.urls.auth_urls')),
    path('api/v1/users/', include('backend.apps.accounts.urls.user_urls')),
    path('api/v1/events/', include('backend.apps.events.urls')),
    path('api/v1/companies/', include('backend.apps.companies.urls')),
    path('api/v1/candidates/', include('backend.apps.candidates.urls')),
    path('api/v1/matching/', include('backend.apps.matching.urls')),
    path('api/v1/notifications/', include('backend.apps.notifications.urls')),
    path('api/v1/messages/', include('backend.apps.notifications.urls')),  # Messages via notifications app
    path('api/v1/employer/', include('backend.apps.employer.urls')),
    path('api/v1/admin/', include('backend.apps.admin_panel.urls')),
]

# Media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)