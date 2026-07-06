"""
Notifications App URLs
"""
from django.urls import path
from .views import NotificationListView, MessageViewSet

app_name = 'notifications'

urlpatterns = [
    # Notifications
    path('', NotificationListView.as_view({'get': 'list'}), name='notification-list'),
    path('<uuid:pk>/read/', NotificationListView.as_view({'patch': 'mark_read'}), name='notification-mark-read'),
    path('mark-all-read/', NotificationListView.as_view({'post': 'mark_all_read'}), name='notification-mark-all-read'),
    path('unread-count/', NotificationListView.as_view({'get': 'unread_count'}), name='notification-unread-count'),
    
    # Messages
    path('messages/', MessageViewSet.as_view({'get': 'list', 'post': 'create'}), name='message-list'),
    path('messages/<uuid:pk>/', MessageViewSet.as_view({'get': 'retrieve'}), name='message-detail'),
]