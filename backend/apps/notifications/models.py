"""
Notifications Models - Notification, Message, CheckIn models for Employment Fair
"""
from django.db import models
from django.conf import settings
from backend.apps.core.models import TimeStampedModel


class Notification(TimeStampedModel):
    """
    User notifications
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    
    type = models.CharField(max_length=50, db_index=True)
    title = models.CharField(max_length=255)
    body = models.TextField()
    
    read = models.BooleanField(default=False, db_index=True)
    link = models.CharField(max_length=500, blank=True)
    
    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'read', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.title}"


class Message(TimeStampedModel):
    """
    Messages between candidates and companies
    """
    connection = models.ForeignKey(
        'candidates.Connection',
        on_delete=models.CASCADE,
        related_name='messages'
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )
    
    body = models.TextField()
    sent_at = models.DateTimeField(auto_now_add=True, db_index=True)
    read_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'messages'
        ordering = ['sent_at']
        indexes = [
            models.Index(fields=['connection', 'sent_at']),
        ]
    
    def __str__(self):
        return f"Message from {self.sender.email}"


class CheckIn(TimeStampedModel):
    """
    Event check-ins
    """
    
    class Method(models.TextChoices):
        QR = 'qr', 'QR Code'
        MANUAL = 'manual', 'Manual'
        WALK_IN = 'walk_in', 'Walk-in'
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='check_ins'
    )
    event = models.ForeignKey(
        'events.Event',
        on_delete=models.CASCADE,
        related_name='check_ins'
    )
    
    method = models.CharField(
        max_length=20,
        choices=Method.choices
    )
    checked_in_at = models.DateTimeField(auto_now_add=True, db_index=True)
    badge_tier = models.CharField(max_length=50)
    
    class Meta:
        db_table = 'check_ins'
        unique_together = ['user', 'event']
        ordering = ['-checked_in_at']
        indexes = [
            models.Index(fields=['event', 'checked_in_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} checked in to {self.event.title}"