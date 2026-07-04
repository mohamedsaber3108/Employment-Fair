"""
Companies Models - Company, Booth, Job, and Recruiter models for Employment Fair
"""
from django.db import models
from django.conf import settings
from backend.apps.core.models import TimeStampedModel
from backend.apps.events.models import Event


class Company(TimeStampedModel):
    """
    Companies participating in fairs
    """
    
    class Size(models.TextChoices):
        STARTUP = 'startup', 'Startup'
        SME = 'sme', 'SME'
        ENTERPRISE = 'enterprise', 'Enterprise'
        MULTINATIONAL = 'multinational', 'Multinational'
    
    class SponsorTier(models.TextChoices):
        PLATINUM = 'platinum', 'Platinum'
        GOLD = 'gold', 'Gold'
        SILVER = 'silver', 'Silver'
        BRONZE = 'bronze', 'Bronze'
    
    class BoothTier(models.TextChoices):
        BASIC = 'basic', 'Basic'
        FEATURED = 'featured', 'Featured'
        PREMIUM = 'premium', 'Premium'
    
    class ApprovalStatus(models.TextChoices):
        PENDING = 'pending', 'Pending'
        APPROVED = 'approved', 'Approved'
        ACTIVE = 'active', 'Active'
        REJECTED = 'rejected', 'Rejected'
        WITHDRAWN = 'withdrawn', 'Withdrawn'
    
    name = models.CharField(max_length=255)
    name_ar = models.CharField(max_length=255, blank=True)
    logo = models.ImageField(upload_to='companies/logos/')
    cover_image = models.ImageField(
        upload_to='companies/covers/',
        null=True,
        blank=True
    )
    
    industry = models.CharField(max_length=100, db_index=True)
    size = models.CharField(
        max_length=20,
        choices=Size.choices,
        db_index=True
    )
    location = models.CharField(max_length=255)
    
    about = models.TextField()
    about_ar = models.TextField(blank=True)
    website = models.URLField()
    
    sponsor_tier = models.CharField(
        max_length=20,
        choices=SponsorTier.choices,
        null=True,
        blank=True,
        db_index=True
    )
    booth_tier = models.CharField(
        max_length=20,
        choices=BoothTier.choices,
        default=BoothTier.BASIC
    )
    
    featured = models.BooleanField(default=False, db_index=True)
    approval_status = models.CharField(
        max_length=20,
        choices=ApprovalStatus.choices,
        default=ApprovalStatus.PENDING,
        db_index=True
    )
    
    # Events participated
    events = models.ManyToManyField(
        Event,
        related_name='companies',
        through='CompanyParticipation'
    )
    
    # Cached counters
    open_roles = models.PositiveIntegerField(default=0)
    usam_editions_participated = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = 'companies'
        ordering = ['-featured', 'name']
        verbose_name_plural = 'Companies'
        indexes = [
            models.Index(fields=['industry', 'size']),
            models.Index(fields=['approval_status', 'featured']),
        ]
    
    def __str__(self):
        return self.name


class CompanyParticipation(TimeStampedModel):
    """
    Through model for Company-Event relationship
    """
    company = models.ForeignKey(Company, on_delete=models.CASCADE)
    event = models.ForeignKey(Event, on_delete=models.CASCADE)
    booth_tier = models.CharField(
        max_length=20,
        choices=Company.BoothTier.choices
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'company_participations'
        unique_together = ['company', 'event']
    
    def __str__(self):
        return f"{self.company.name} - {self.event.title}"


class Booth(TimeStampedModel):
    """
    Company booth at a specific event
    """
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='booths'
    )
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='booths'
    )
    
    # Position on map
    section = models.CharField(max_length=50)
    position_x = models.FloatField()
    position_y = models.FloatField()
    
    tier = models.CharField(
        max_length=20,
        choices=Company.BoothTier.choices
    )
    
    is_live = models.BooleanField(default=False, db_index=True)
    is_open = models.BooleanField(default=False, db_index=True)
    
    # Branding
    accent_color = models.CharField(max_length=7, blank=True)
    banner_url = models.URLField(blank=True)
    video_url = models.URLField(blank=True)
    
    chat_enabled = models.BooleanField(default=True)
    
    # Cached stats
    visit_count = models.PositiveIntegerField(default=0)
    cv_drop_count = models.PositiveIntegerField(default=0)
    chat_message_count = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = 'booths'
        unique_together = ['company', 'event']
        ordering = ['section', 'position_x']
        indexes = [
            models.Index(fields=['event', 'is_live', 'is_open']),
        ]
    
    def __str__(self):
        return f"{self.company.name} - {self.event.title}"


class Job(TimeStampedModel):
    """
    Job positions posted by companies
    """
    
    class Type(models.TextChoices):
        FULL_TIME = 'full_time', 'Full-Time'
        PART_TIME = 'part_time', 'Part-Time'
        INTERNSHIP = 'internship', 'Internship'
        CONTRACT = 'contract', 'Contract'
        REMOTE = 'remote', 'Remote'
    
    class Seniority(models.TextChoices):
        ENTRY = 'entry', 'Entry Level'
        JUNIOR = 'junior', 'Junior'
        MID = 'mid', 'Mid-Level'
        SENIOR = 'senior', 'Senior'
    
    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        CLOSED = 'closed', 'Closed'
        DRAFT = 'draft', 'Draft'
    
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='jobs'
    )
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='jobs'
    )
    
    title = models.CharField(max_length=255)
    title_ar = models.CharField(max_length=255, blank=True)
    
    type = models.CharField(
        max_length=20,
        choices=Type.choices,
        db_index=True
    )
    seniority = models.CharField(
        max_length=20,
        choices=Seniority.choices,
        db_index=True
    )
    
    location = models.CharField(max_length=255)
    salary_range = models.CharField(max_length=100, blank=True)
    
    description = models.TextField()
    requirements = models.JSONField(default=list)  # List of requirement strings
    skills = models.JSONField(default=list)  # List of required skills
    
    deadline = models.DateField(null=True, blank=True, db_index=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
        db_index=True
    )
    featured = models.BooleanField(default=False, db_index=True)
    
    applicants_count = models.PositiveIntegerField(default=0)
    
    class Meta:
        db_table = 'jobs'
        ordering = ['-featured', '-created_at']
        indexes = [
            models.Index(fields=['company', 'event', 'status']),
            models.Index(fields=['type', 'seniority']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.company.name}"


class Recruiter(TimeStampedModel):
    """
    Recruiter team members from companies
    """
    
    class Role(models.TextChoices):
        ADMIN = 'admin', 'Admin'
        RECRUITER = 'recruiter', 'Recruiter'
        VIEWER = 'viewer', 'Viewer'
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='recruiter_profiles'
    )
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='recruiters'
    )
    
    title = models.CharField(max_length=255)
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.RECRUITER
    )
    
    assigned_job_categories = models.JSONField(default=list)
    is_online = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'recruiters'
        ordering = ['user__first_name']
    
    def __str__(self):
        return f"{self.user.get_full_name()} - {self.company.name}"