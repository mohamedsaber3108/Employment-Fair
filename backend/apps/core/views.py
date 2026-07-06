"""
Core App Views - Health Check Endpoints
"""
from django.http import JsonResponse
from django.db import connection
from django.core.cache import cache
import time


def health_check(request):
    """
    Basic health check endpoint.
    Returns 200 if the service is running.
    """
    return JsonResponse({
        'success': True,
        'data': {
            'status': 'healthy',
            'service': 'employment-fair-api',
        },
        'message': 'Service is running',
        'errors': None
    })


def readiness_check(request):
    """
    Readiness check endpoint.
    Checks if the service is ready to accept requests.
    Verifies database and cache connectivity.
    """
    checks = {
        'database': False,
        'cache': False,
    }
    
    # Check database connectivity
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
        checks['database'] = True
    except Exception as e:
        checks['database_error'] = str(e)
    
    # Check cache connectivity
    try:
        cache.set('health_check', 'ok', 10)
        if cache.get('health_check') == 'ok':
            checks['cache'] = True
        else:
            checks['cache_error'] = 'Cache read/write failed'
    except Exception as e:
        checks['cache_error'] = str(e)
    
    all_healthy = all(v is True for k, v in checks.items() if not k.endswith('_error'))
    
    return JsonResponse({
        'success': all_healthy,
        'data': {
            'status': 'ready' if all_healthy else 'not_ready',
            'checks': checks,
        },
        'message': 'Service is ready' if all_healthy else 'Service is not ready',
        'errors': None if all_healthy else checks
    }, status=200 if all_healthy else 503)


def liveness_check(request):
    """
    Liveness check endpoint.
    Returns 200 if the service is alive (not deadlocked).
    """
    return JsonResponse({
        'success': True,
        'data': {
            'status': 'alive',
            'timestamp': time.time(),
        },
        'message': 'Service is alive',
        'errors': None
    })