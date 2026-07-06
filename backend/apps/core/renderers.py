"""
Custom Renderers for Employment Fair Backend
"""
from rest_framework.renderers import JSONRenderer
from rest_framework import status


class CustomJSONRenderer(JSONRenderer):
    """
    Custom JSON renderer that wraps all API responses in a consistent format.
    
    Success response format:
    {
        "success": true,
        "data": {...},
        "message": "Success message",
        "errors": null
    }
    
    Error response format:
    {
        "success": false,
        "data": null,
        "message": "Error message",
        "errors": {...}
    }
    """
    
    def render(self, data, accepted_media_type=None, renderer_context=None):
        """
        Render the data in a consistent format.
        """
        response = renderer_context.get('response', None)
        
        if response is not None:
            status_code = response.status_code
            
            # Determine if this is a success or error response
            is_success = status.is_success(status_code)
            
            # Handle pagination responses
            if isinstance(data, dict) and 'results' in data:
                # This is a paginated response, keep the pagination structure
                # but wrap it in our standard format
                rendered_data = {
                    'success': True,
                    'data': data,
                    'message': 'Success',
                    'errors': None
                }
            elif isinstance(data, dict):
                # Check if this is already a formatted response
                if 'success' in data and 'data' in data:
                    # Already formatted, pass through
                    rendered_data = data
                elif 'success' in data and data.get('success') is False:
                    # Error response from exception handler
                    rendered_data = data
                else:
                    # Standard success response
                    rendered_data = {
                        'success': is_success,
                        'data': data,
                        'message': 'Success' if is_success else 'Error',
                        'errors': None
                    }
            elif data is None:
                # Empty response (e.g., 204 No Content)
                rendered_data = {
                    'success': is_success,
                    'data': None,
                    'message': 'Success' if is_success else 'Error',
                    'errors': None
                }
            else:
                # List or other data type
                rendered_data = {
                    'success': is_success,
                    'data': data,
                    'message': 'Success' if is_success else 'Error',
                    'errors': None
                }
        else:
            rendered_data = {
                'success': True,
                'data': data,
                'message': 'Success',
                'errors': None
            }
        
        return super().render(rendered_data, accepted_media_type, renderer_context)