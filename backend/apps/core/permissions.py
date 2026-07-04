"""
Custom Permissions for Employment Fair Backend
"""
from rest_framework import permissions


class IsCandidate(permissions.BasePermission):
    """
    Permission class for candidate-only endpoints.
    Allows access only to users with 'candidate' role.
    """
    
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and 
            request.user.role == 'candidate'
        )


class IsEmployer(permissions.BasePermission):
    """
    Permission class for employer-only endpoints.
    Allows access only to users with 'employer' role.
    """
    
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and 
            request.user.role == 'employer'
        )


class IsOrganizer(permissions.BasePermission):
    """
    Permission class for organizer-only endpoints.
    Allows access only to users with 'organizer' role.
    """
    
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and 
            request.user.role == 'organizer'
        )


class IsOwner(permissions.BasePermission):
    """
    Permission class for platform owner-only endpoints.
    Allows access only to users with 'owner' role.
    """
    
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and 
            request.user.role == 'owner'
        )


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Permission class that allows read access to all authenticated users,
    but write access only to platform owners.
    """
    
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return (
            request.user.is_authenticated and 
            request.user.role == 'owner'
        )


class IsOrganizerOrOwner(permissions.BasePermission):
    """
    Permission class for organizer or owner endpoints.
    """
    
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and 
            request.user.role in ['organizer', 'owner']
        )


class IsEmployerOrOrganizer(permissions.BasePermission):
    """
    Permission class for employer or organizer endpoints.
    """
    
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and 
            request.user.role in ['employer', 'organizer', 'owner']
        )


class IsActiveUser(permissions.BasePermission):
    """
    Permission class that only allows access to active users.
    """
    
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and 
            request.user.status == 'active' and
            not request.user.is_deleted
        )


class IsObjectOwner(permissions.BasePermission):
    """
    Permission class for object-level ownership.
    Requires the object to have a 'user' or 'owner' attribute.
    """
    
    def has_object_permission(self, request, view, obj):
        # Check if object has user attribute
        if hasattr(obj, 'user'):
            return obj.user == request.user
        # Check if object has owner attribute
        if hasattr(obj, 'owner'):
            return obj.owner == request.user
        # Check if object has candidate attribute (for candidate-owned objects)
        if hasattr(obj, 'candidate'):
            return obj.candidate.user == request.user
        # Check if object has company attribute (for company-owned objects)
        if hasattr(obj, 'company'):
            if hasattr(obj.company, 'recruiters'):
                return obj.company.recruiters.filter(user=request.user).exists()
        return False


class IsRecruiterOfCompany(permissions.BasePermission):
    """
    Permission class for recruiters of a specific company.
    """
    
    def has_object_permission(self, request, view, obj):
        if hasattr(obj, 'company'):
            return obj.company.recruiters.filter(user=request.user).exists()
        return False