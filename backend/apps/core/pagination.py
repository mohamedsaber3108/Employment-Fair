"""
Custom Pagination Classes for Employment Fair Backend
"""
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class CustomPageNumberPagination(PageNumberPagination):
    """
    Custom pagination class that provides consistent pagination response format.
    
    Response format:
    {
        "count": total_count,
        "next": next_page_url or null,
        "previous": previous_page_url or null,
        "total_pages": total_number_of_pages,
        "current_page": current_page_number,
        "page_size": items_per_page,
        "results": [...]
    }
    """
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100
    
    def get_paginated_response(self, data):
        return Response({
            'count': self.page.paginator.count,
            'next': self.get_next_link(),
            'previous': self.get_previous_link(),
            'total_pages': self.page.paginator.num_pages,
            'current_page': self.page.number,
            'page_size': self.page_size,
            'results': data
        })
    
    def get_paginated_response_schema(self, schema):
        """
        Override to provide OpenAPI schema for paginated responses.
        """
        return {
            'type': 'object',
            'properties': {
                'count': {
                    'type': 'integer',
                    'example': 100,
                },
                'next': {
                    'type': 'string',
                    'nullable': True,
                    'format': 'uri',
                    'example': 'http://api.example.org/accounts/?page=4',
                },
                'previous': {
                    'type': 'string',
                    'nullable': True,
                    'format': 'uri',
                    'example': 'http://api.example.org/accounts/?page=2',
                },
                'total_pages': {
                    'type': 'integer',
                    'example': 5,
                },
                'current_page': {
                    'type': 'integer',
                    'example': 3,
                },
                'page_size': {
                    'type': 'integer',
                    'example': 20,
                },
                'results': schema,
            },
        }