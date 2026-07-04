import factory
from django.contrib.auth import get_user_model
from apps.candidates.models import CandidateProfile
from apps.companies.models import Company, Job
from apps.events.models import Event

User = get_user_model()

class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User
    
    email = factory.Faker('email')
    first_name = factory.Faker('first_name')
    last_name = factory.Faker('last_name')
    role = 'candidate'
    username = factory.LazyAttribute(lambda obj: obj.email)
    
    @factory.post_generation
    def password(self, create, extracted):
        if not create:
            return
        if extracted:
            self.set_password(extracted)
        else:
            self.set_password('defaultpassword')

class CandidateProfileFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = CandidateProfile
    
    user = factory.SubFactory(UserFactory)
    username = factory.Faker('user_name')
    headline = factory.Faker('job')
    university = factory.Faker('company')
    major = 'Computer Science'
    graduation_year = 2025
    skills = ['Python', 'JavaScript', 'React']
    career_goals = ['Software Engineering']

class EventFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Event
    
    title = factory.Faker('sentence', nb_words=4)
    slug = factory.Faker('slug')
    edition = 1
    status = 'published'
    date = '2025-03-15'
    end_date = '2025-03-16'
    location = 'Cairo, Egypt'
    description = factory.Faker('paragraph')

class CompanyFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Company
    
    name = factory.Faker('company')
    industry = 'Technology'
    size = 'enterprise'
    location = 'Cairo, Egypt'
    about = factory.Faker('paragraph')
    website = factory.Faker('url')
    approval_status = 'active'


class JobFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Job
    
    title = factory.Faker('job')
    company = factory.SubFactory(CompanyFactory)
    event = factory.SubFactory(EventFactory)
    type = 'full_time'
    seniority = 'mid'
    location = 'Cairo, Egypt'
    description = factory.Faker('paragraph')
    requirements = ['Python', 'Django', 'REST API']
    skills = ['Python', 'Django', 'REST API']
    status = 'active'
