"""
Candidates Models - CandidateProfile, Application, Meeting, Connection, Interview, Offer, Achievement models
"""
from django.db import models
from django.conf import settings
from backend.apps.core.models import TimeStampedModel
from backend.apps.events.models import Event, Session
from backend.apps.companies.models import Company, Job, Booth, Recruiter


class CandidateProfile(TimeStampedModel):
    """
    Extended profile for candidates
    """
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='candidate_profile'
    )
    
    username = models.CharField(max_length=50, unique=True, db_index=True)
    headline = models.CharField(max_length=255)
    headline_ar = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)
    
    university = models.CharField(max_length=255, db_index=True)
    major = models.CharField(max_length=255, db_index=True)
    graduation_year = models.PositiveIntegerField(db_index=True)
    
    skills = models.JSONField(default=list)
    interests = models.JSONField(default=list)
    career_goals = models.JSONField(default=list)
    
    cv_file = models.FileField(
        upload_to='cvs/',
        null=True,
        blank=True
    )
    cv_filename = models.CharField(max_length=255, blank=True)
    
    linkedin = models.URLField(blank=True)
    portfolio_url = models.URLField(blank=True)
    
    # Preferences
    preferred_job_type = models.JSONField(default=list)
    preferred_location = models.JSONField(default=list)
    preferred_industries = models.JSONField(default=list)
    
    # Saved items
    saved_jobs = models.ManyToManyField(
        Job,
        related_name='saved_by',
        blank=True
    )
    saved_companies = models.ManyToManyField(
        Company,
        related_name='saved_by',
        blank=True
    )
    saved_sessions = models.ManyToManyField(
        Session,
        related_name='registered_candidates',
        blank=True
    )
    
    # Profile completeness
    profile_score = models.PositiveIntegerField(default=0)  # 0-100
    
    # Gamification
    usam_points = models.PositiveIntegerField(default=0)
    
    # Fair history
    events_attended = models.ManyToManyField(
        Event,
        related_name='attendees',
        blank=True
    )
    
    # Privacy
    is_public_profile = models.BooleanField(default=False)
    blocked_companies = models.ManyToManyField(
        Company,
        related_name='blocked_by',
        blank=True
    )
    allow_ai_data_usage = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'candidate_profiles'
        ordering = ['-profile_score', '-created_at']
        indexes = [
            models.Index(fields=['university', 'major']),
            models.Index(fields=['graduation_year']),
            models.Index(fields=['profile_score']),
        ]
    
    def __str__(self):
        return f"{self.user.get_full_name()} (@{self.username})"


class Application(TimeStampedModel):
    """
    Job applications from candidates
    """
    
    class Source(models.TextChoices):
        BOOTH_DROP = 'booth_drop', 'Booth Drop'
        DIRECT = 'direct', 'Direct Application'
        AI_MATCH = 'ai_match', 'AI Match'
        MEETING_REFERRAL = 'meeting_referral', 'Meeting Referral'
    
    class Status(models.TextChoices):
        SUBMITTED = 'submitted', 'Submitted'
        VIEWED = 'viewed', 'Viewed'
        SHORTLISTED = 'shortlisted', 'Shortlisted'
        INTERVIEW = 'interview', 'Interview'
        OFFER = 'offer', 'Offer'
        REJECTED = 'rejected', 'Rejected'
        WITHDRAWN = 'withdrawn', 'Withdrawn'
    
    candidate = models.ForeignKey(
        CandidateProfile,
        on_delete=models.CASCADE,
        related_name='applications'
    )
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name='applications'
    )
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='applications'
    )
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='applications'
    )
    
    source = models.CharField(
        max_length=30,
        choices=Source.choices,
        db_index=True
    )
    cover_note = models.TextField(blank=True)
    cv_filename = models.CharField(max_length=255)
    
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.SUBMITTED,
        db_index=True
    )
    
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)
    last_updated = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'applications'
        ordering = ['-submitted_at']
        indexes = [
            models.Index(fields=['candidate', 'status']),
            models.Index(fields=['company', 'job', 'status']),
        ]
    
    def __str__(self):
        return f"{self.candidate.user.get_full_name()} → {self.job.title}"


class Meeting(TimeStampedModel):
    """
    1:1 or group meetings between candidates and recruiters
    """
    
    class Type(models.TextChoices):
        ONE_ON_ONE = 'one_on_one', '1:1'
        GROUP = 'group', 'Group'
    
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        CONFIRMED = 'confirmed', 'Confirmed'
        COMPLETED = 'completed', 'Completed'
        CANCELLED = 'cancelled', 'Cancelled'
        NO_SHOW = 'no_show', 'No Show'
    
    candidate = models.ForeignKey(
        CandidateProfile,
        on_delete=models.CASCADE,
        related_name='meetings'
    )
    recruiter = models.ForeignKey(
        Recruiter,
        on_delete=models.CASCADE,
        related_name='meetings'
    )
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='meetings'
    )
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='meetings'
    )
    booth = models.ForeignKey(
        Booth,
        on_delete=models.CASCADE,
        related_name='meetings'
    )
    
    type = models.CharField(
        max_length=20,
        choices=Type.choices,
        default=Type.ONE_ON_ONE
    )
    
    date = models.DateField(db_index=True)
    time = models.TimeField()
    duration = models.PositiveIntegerField(default=30)  # minutes
    
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True
    )
    
    notes = models.TextField(blank=True)
    candidate_rating = models.PositiveIntegerField(null=True, blank=True)  # 1-5
    internal_rating = models.PositiveIntegerField(null=True, blank=True)  # employer's rating
    
    assigned_recruiter = models.ForeignKey(
        Recruiter,
        on_delete=models.SET_NULL,
        null=True,
        related_name='assigned_meetings'
    )
    
    class Meta:
        db_table = 'meetings'
        ordering = ['date', 'time']
        indexes = [
            models.Index(fields=['candidate', 'status']),
            models.Index(fields=['company', 'date']),
        ]
    
    def __str__(self):
        return f"Meeting: {self.candidate.user.get_full_name()} & {self.company.name}"


class Connection(TimeStampedModel):
    """
    Mutual connections between candidates and companies
    """
    
    class Source(models.TextChoices):
        MEETING = 'meeting', 'Meeting'
        CV_DROP = 'cv_drop', 'CV Drop'
        INTEREST_SIGNAL = 'interest_signal', 'Interest Signal'
        EXPLICIT_REQUEST = 'explicit_request', 'Explicit Request'
        SPEED_NETWORKING = 'speed_networking', 'Speed Networking'
    
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        ACCEPTED = 'accepted', 'Accepted'
        DECLINED = 'declined', 'Declined'
        BLOCKED = 'blocked', 'Blocked'
    
    candidate = models.ForeignKey(
        CandidateProfile,
        on_delete=models.CASCADE,
        related_name='connections'
    )
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='connections'
    )
    recruiter = models.ForeignKey(
        Recruiter,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='connections'
    )
    
    source = models.CharField(
        max_length=30,
        choices=Source.choices
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True
    )
    
    messaging_enabled = models.BooleanField(default=False)
    post_fair_expires_at = models.DateTimeField(null=True, blank=True)
    
    interaction_history = models.JSONField(default=list)
    
    class Meta:
        db_table = 'connections'
        unique_together = ['candidate', 'company']
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['candidate', 'status']),
            models.Index(fields=['company', 'status']),
        ]
    
    def __str__(self):
        return f"{self.candidate.user.get_full_name()} ↔ {self.company.name}"


class Interview(TimeStampedModel):
    """
    Interview invitations and outcomes
    """
    
    class Type(models.TextChoices):
        ONLINE = 'online', 'Online'
        PHONE = 'phone', 'Phone'
        ONSITE = 'onsite', 'On-site'
    
    class Status(models.TextChoices):
        INVITED = 'invited', 'Invited'
        ACCEPTED = 'accepted', 'Accepted'
        DECLINED = 'declined', 'Declined'
        RESCHEDULED = 'rescheduled', 'Rescheduled'
        COMPLETED = 'completed', 'Completed'
        CANCELLED = 'cancelled', 'Cancelled'
    
    class Outcome(models.TextChoices):
        OFFER = 'offer', 'Offer'
        REJECTED = 'rejected', 'Rejected'
        HOLD = 'hold', 'On Hold'
    
    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        related_name='interviews'
    )
    candidate = models.ForeignKey(
        CandidateProfile,
        on_delete=models.CASCADE,
        related_name='interviews'
    )
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='interviews'
    )
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name='interviews'
    )
    
    type = models.CharField(
        max_length=20,
        choices=Type.choices
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.INVITED,
        db_index=True
    )
    outcome = models.CharField(
        max_length=20,
        choices=Outcome.choices,
        null=True,
        blank=True
    )
    
    proposed_slots = models.JSONField(default=list)  # [{"date": "2025-03-15", "time": "10:00"}, ...]
    confirmed_slot = models.JSONField(null=True, blank=True)
    
    employer_notes = models.TextField(blank=True)
    candidate_notes = models.TextField(blank=True)
    candidate_rating = models.PositiveIntegerField(null=True, blank=True)
    
    class Meta:
        db_table = 'interviews'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['candidate', 'status']),
            models.Index(fields=['company', 'status']),
        ]
    
    def __str__(self):
        return f"Interview: {self.candidate.user.get_full_name()} - {self.job.title}"


class Offer(TimeStampedModel):
    """
    Job offers to candidates
    """
    
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        ACCEPTED = 'accepted', 'Accepted'
        DECLINED = 'declined', 'Declined'
        EXPIRED = 'expired', 'Expired'
    
    interview = models.ForeignKey(
        Interview,
        on_delete=models.CASCADE,
        related_name='offers'
    )
    candidate = models.ForeignKey(
        CandidateProfile,
        on_delete=models.CASCADE,
        related_name='offers'
    )
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='offers'
    )
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name='offers'
    )
    
    role = models.CharField(max_length=255)
    salary_range = models.CharField(max_length=100, blank=True)
    start_date = models.DateField(null=True, blank=True)
    expiry_date = models.DateField(db_index=True)
    
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True
    )
    message = models.TextField(blank=True)
    
    class Meta:
        db_table = 'offers'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['candidate', 'status']),
            models.Index(fields=['company', 'status']),
        ]
    
    def __str__(self):
        return f"Offer: {self.role} to {self.candidate.user.get_full_name()}"


class Achievement(TimeStampedModel):
    """
    Gamification badges for candidates
    """
    candidate = models.ForeignKey(
        CandidateProfile,
        on_delete=models.CASCADE,
        related_name='achievements'
    )
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    
    badge = models.CharField(max_length=50)
    label = models.CharField(max_length=255)
    description = models.TextField()
    earned_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'achievements'
        ordering = ['-earned_at']
    
    def __str__(self):
        return f"{self.candidate.user.get_full_name()} earned {self.label}"