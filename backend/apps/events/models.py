"""
Events Models - Event, Session, and Speaker models for Employment Fair
"""
from django.db import models
from backend.apps.core.models import TimeStampedModel


class Event(TimeStampedModel):
    """
    Employment Fair Event
    """
    
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        PUBLISHED = 'published', 'Published'
        LIVE = 'live', 'Live'
        ENDED = 'ended', 'Ended'
        ARCHIVED = 'archived', 'Archived'
    
    title = models.CharField(max_length=255)
    title_ar = models.CharField(max_length=255, blank=True)
    slug = models.SlugField(unique=True, db_index=True)
    edition = models.PositiveIntegerField()
    
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.DRAFT,
        db_index=True
    )
    
    date = models.DateField(db_index=True)
    end_date = models.DateField()
    location = models.CharField(max_length=255)
    
    is_virtual = models.BooleanField(default=False)
    is_hybrid = models.BooleanField(default=False)
    
    cover_image = models.ImageField(
        upload_to='events/covers/',
        null=True,
        blank=True
    )
    description = models.TextField()
    
    # Branding
    primary_color = models.CharField(max_length=7, default='#0a3836')
    logo_url = models.URLField(blank=True)
    
    # Registration
    registration_open = models.BooleanField(default=False)
    registration_close_date = models.DateField(null=True, blank=True)
    max_capacity = models.PositiveIntegerField(null=True, blank=True)
    
    # Counters (cached)
    companies_count = models.PositiveIntegerField(default=0)
    sessions_count = models.PositiveIntegerField(default=0)
    registered_count = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = 'events'
        ordering = ['-date']
        indexes = [
            models.Index(fields=['status', 'date']),
            models.Index(fields=['slug']),
        ]
    
    def __str__(self):
        return f"{self.title} - Edition {self.edition}"


class Session(TimeStampedModel):
    """
    Fair Sessions (keynotes, workshops, panels, networking)
    """
    
    class Type(models.TextChoices):
        KEYNOTE = 'keynote', 'Keynote'
        PANEL = 'panel', 'Panel Discussion'
        WORKSHOP = 'workshop', 'Workshop'
        FIRESIDE = 'fireside', 'Fireside Chat'
        NETWORKING = 'networking', 'Networking'
        SPEED_NETWORKING = 'speed_networking', 'Speed Networking'
        CEREMONY = 'ceremony', 'Ceremony'
        EXPO = 'expo', 'Exhibition'
    
    class Status(models.TextChoices):
        SCHEDULED = 'scheduled', 'Scheduled'
        LIVE = 'live', 'Live'
        COMPLETED = 'completed', 'Completed'
        CANCELLED = 'cancelled', 'Cancelled'
    
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='sessions'
    )
    title = models.CharField(max_length=255)
    title_ar = models.CharField(max_length=255, blank=True)
    
    type = models.CharField(
        max_length=30,
        choices=Type.choices,
        db_index=True
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.SCHEDULED,
        db_index=True
    )
    
    date = models.DateField(db_index=True)
    start_time = models.TimeField()
    end_time = models.TimeField()
    
    description = models.TextField()
    room_location = models.CharField(max_length=100)
    
    capacity = models.PositiveIntegerField(null=True, blank=True)
    registered_count = models.PositiveIntegerField(default=0)
    waitlist_count = models.PositiveIntegerField(default=0)
    
    requires_ticket = models.BooleanField(default=False)
    is_all_day = models.BooleanField(default=False)
    
    recording_url = models.URLField(blank=True)
    sponsored_by = models.CharField(max_length=255, blank=True)
    
    class Meta:
        db_table = 'sessions'
        ordering = ['date', 'start_time']
        indexes = [
            models.Index(fields=['event', 'date', 'type']),
            models.Index(fields=['status']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.event.title}"


class Speaker(TimeStampedModel):
    """
    Session Speakers
    """
    name = models.CharField(max_length=255)
    title = models.CharField(max_length=255)
    company = models.CharField(max_length=255)
    avatar = models.ImageField(
        upload_to='speakers/',
        null=True,
        blank=True
    )
    bio = models.TextField()
    linkedin = models.URLField(blank=True)
    
    sessions = models.ManyToManyField(
        Session,
        related_name='speakers'
    )
    
    class Meta:
        db_table = 'speakers'
        ordering = ['name']
    
    def __str__(self):
        return f"{self.name} - {self.company}"