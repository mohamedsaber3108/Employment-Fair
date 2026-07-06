"""
Custom Exception Handler for Employment Fair Backend
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from django.core.exceptions import ValidationError as DjangoValidationError
from django.http import Http404
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Custom exception handler that formats all errors in a consistent format.
    
    Response format:
    {
        "success": false,
        "data": null,
        "message": "Error message",
        "errors": {
            "field": ["error message"]
        }
    }
    """
    # Call REST framework's default exception handler first
    response = exception_handler(exc, context)
    
    if response is not None:
        # Get the original error data
        error_data = response.data
        
        # Handle different error formats
        if isinstance(error_data, dict):
            message = error_data.get('detail', 'An error occurred')
            errors = {k: v for k, v in error_data.items() if k != 'detail'}
        elif isinstance(error_data, list):
            message = str(error_data[0]) if error_data else 'An error occurred'
            errors = {'non_field_errors': error_data}
        else:
            message = str(error_data)
            errors = {}
        
        # Format the response
        response.data = {
            'success': False,
            'data': None,
            'message': message,
            'errors': errors if errors else None
        }
        
        # Log the error
        logger.error(
            f"API Error: {exc.__class__.__name__} - {message}",
            extra={
                'status_code': response.status_code,
                'errors': errors,
                'context': context
            }
        )
        
        return response
    
    # Handle Django validation errors
    if isinstance(exc, DjangoValidationError):
        return Response(
            {
                'success': False,
                'data': None,
                'message': 'Validation error',
                'errors': exc.message_dict if hasattr(exc, 'message_dict') else {'non_field_errors': [str(exc)]}
            },
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Handle 404 errors
    if isinstance(exc, Http404):
        return Response(
            {
                'success': False,
                'data': None,
                'message': 'Not found',
                'errors': None
            },
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Log unexpected exceptions
    logger.exception(f"Unexpected exception: {exc.__class__.__name__}")
    
    return Response(
        {
            'success': False,
            'data': None,
            'message': 'Internal server error',
            'errors': None
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
    )


class APIException(Exception):
    """
    Base API exception class.
    """
    status_code = status.HTTP_400_BAD_REQUEST
    default_message = 'An error occurred'
    
    def __init__(self, message=None, errors=None, status_code=None):
        self.message = message or self.default_message
        self.errors = errors
        if status_code:
            self.status_code = status_code
        super().__init__(self.message)


class ValidationError(APIException):
    """
    Validation error exception.
    """
    status_code = status.HTTP_400_BAD_REQUEST
    default_message = 'Validation error'


class NotFoundError(APIException):
    """
    Not found error exception.
    """
    status_code = status.HTTP_404_NOT_FOUND
    default_message = 'Resource not found'


class PermissionDeniedError(APIException):
    """
    Permission denied error exception.
    """
    status_code = status.HTTP_403_FORBIDDEN
    default_message = 'Permission denied'


class AuthenticationFailedError(APIException):
    """
    Authentication failed error exception.
    """
    status_code = status.HTTP_401_UNAUTHORIZED
    default_message = 'Authentication failed'


class RateLimitExceededError(APIException):
    """
    Rate limit exceeded error exception.
    """
    status_code = status.HTTP_429_TOO_MANY_REQUESTS
    default_message = 'Rate limit exceeded'