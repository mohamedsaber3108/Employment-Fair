"""
Notifications Views - Views for notifications and messages
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404

from backend.apps.core.permissions import IsCandidate, IsActiveUser
from backend.apps.core.pagination import StandardPagination
from backend.apps.notifications.models import Notification, Message
from backend.apps.candidates.models import Connection


class NotificationListView(viewsets.ViewSet):
    """
    ViewSet for notification management
    """
    permission_classes = [IsAuthenticated, IsActiveUser]
    pagination_class = StandardPagination
    
    def list(self, request):
        """List all notifications for the current user"""
        queryset = Notification.objects.filter(
            user=request.user
        ).order_by('-created_at')
        
        # Filter by read status
        read_status = request.query_params.get('read')
        if read_status:
            is_read = read_status.lower() == 'true'
            queryset = queryset.filter(read=is_read)
        
        # Filter by type
        notification_type = request.query_params.get('type')
        if notification_type:
            queryset = queryset.filter(type=notification_type)
        
        # Paginate
        paginator = StandardPagination()
        page = paginator.paginate_queryset(queryset, request)
        
        data = [{
            'uuid': str(n.uuid),
            'type': n.type,
            'title': n.title,
            'body': n.body,
            'read': n.read,
            'link': n.link,
            'created_at': n.created_at
        } for n in page]
        
        return paginator.get_paginated_response(data)
    
    @action(detail=True, methods=['patch'])
    def mark_read(self, request, pk=None):
        """Mark a notification as read"""
        notification = get_object_or_404(
            Notification, uuid=pk, user=request.user
        )
        notification.read = True
        notification.save(update_fields=['read'])
        return Response({
            'message': 'Notification marked as read',
            'data': {
                'uuid': str(notification.uuid),
                'read': notification.read
            }
        })
    
    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        """Mark all notifications as read"""
        updated = Notification.objects.filter(
            user=request.user,
            read=False
        ).update(read=True)
        
        return Response({
            'message': f'{updated} notifications marked as read'
        })
    
    @action(detail=False, methods=['get'])
    def unread_count(self, request):
        """Get unread notification count"""
        count = Notification.objects.filter(
            user=request.user,
            read=False
        ).count()
        
        return Response({'unread_count': count})


class MessageViewSet(viewsets.ViewSet):
    """
    ViewSet for message management
    """
    permission_classes = [IsAuthenticated, IsActiveUser]
    pagination_class = StandardPagination
    
    def list(self, request):
        """List all message threads for the current user"""
        # Get connections with messaging enabled
        if request.user.role == 'candidate':
            connections = Connection.objects.filter(
                candidate__user=request.user,
                status='accepted',
                messaging_enabled=True
            ).select_related('company', 'candidate__user')
        else:
            # Employer
            connections = Connection.objects.filter(
                company__recruiters__user=request.user,
                status='accepted',
                messaging_enabled=True
            ).select_related('company', 'candidate__user')
        
        # Get latest message for each connection
        threads = []
        for conn in connections:
            latest_message = Message.objects.filter(
                connection=conn
            ).order_by('-sent_at').first()
            
            threads.append({
                'connection_uuid': str(conn.uuid),
                'company_name': conn.company.name,
                'company_logo': conn.company.logo.url if conn.company.logo else None,
                'candidate_name': conn.candidate.user.get_full_name(),
                'latest_message': latest_message.body[:50] if latest_message else '',
                'latest_message_time': latest_message.sent_at if latest_message else None,
                'unread_count': Message.objects.filter(
                    connection=conn,
                    read_at__isnull=True
                ).exclude(sender=request.user).count()
            })
        
        return Response(threads)
    
    def retrieve(self, request, pk=None):
        """Get messages for a specific connection"""
        # Verify connection exists and user has access
        try:
            if request.user.role == 'candidate':
                connection = Connection.objects.get(
                    uuid=pk,
                    candidate__user=request.user,
                    status='accepted',
                    messaging_enabled=True
                )
            else:
                connection = Connection.objects.get(
                    uuid=pk,
                    company__recruiters__user=request.user,
                    status='accepted',
                    messaging_enabled=True
                )
        except Connection.DoesNotExist:
            return Response(
                {'error': 'Connection not found or messaging not enabled'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Get messages
        messages = Message.objects.filter(
            connection=connection
        ).order_by('sent_at')
        
        # Mark messages as read
        Message.objects.filter(
            connection=connection,
            read_at__isnull=True
        ).exclude(sender=request.user).update(read_at=timezone.now())
        
        data = [{
            'uuid': str(m.uuid),
            'sender_name': m.sender.get_full_name(),
            'sender_uuid': str(m.sender.uuid),
            'body': m.body,
            'sent_at': m.sent_at,
            'read_at': m.read_at,
            'is_mine': m.sender == request.user
        } for m in messages]
        
        return Response(data)
    
    def create(self, request):
        """Send a message"""
        connection_uuid = request.data.get('connection_uuid')
        body = request.data.get('body')
        
        if not connection_uuid or not body:
            return Response(
                {'error': 'connection_uuid and body are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verify connection exists and user has access
        try:
            if request.user.role == 'candidate':
                connection = Connection.objects.get(
                    uuid=connection_uuid,
                    candidate__user=request.user,
                    status='accepted',
                    messaging_enabled=True
                )
            else:
                connection = Connection.objects.get(
                    uuid=connection_uuid,
                    company__recruiters__user=request.user,
                    status='accepted',
                    messaging_enabled=True
                )
        except Connection.DoesNotExist:
            return Response(
                {'error': 'Connection not found or messaging not enabled'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Create message
        message = Message.objects.create(
            connection=connection,
            sender=request.user,
            body=body
        )
        
        return Response({
            'uuid': str(message.uuid),
            'body': message.body,
            'sent_at': message.sent_at
        }, status=status.HTTP_201_CREATED)