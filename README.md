# Employment Fair Backend

A Django REST Framework backend for the Employment Fair platform, providing APIs for job fairs, recruitment, and networking events.

## Features

- **Authentication**: JWT-based authentication with social auth support (Google, LinkedIn, Microsoft)
- **User Management**: Custom user model with multiple user types (Candidate, Employer, Staff, Admin)
- **Events**: Job fair event management
- **Companies**: Company profiles and booth management
- **Jobs**: Job postings and applications
- **Matching**: AI-powered job-candidate matching
- **Networking**: Speed networking and lounge features
- **Notifications**: Real-time notification system
- **Analytics**: Dashboard and reporting for all user types

## Tech Stack

- **Framework**: Django 5.0 + Django REST Framework 3.15
- **Database**: PostgreSQL (SQLite for development)
- **Authentication**: JWT (djangorestframework-simplejwt) + django-allauth
- **API Documentation**: drf-spectacular (OpenAPI/Swagger)
- **Admin UI**: django-unfold
- **Storage**: AWS S3 (django-storages)
- **Testing**: pytest + pytest-django

## Project Structure

```
employment-fair-backend/
├── backend/
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py
│   │   │   ├── development.py
│   │   │   ├── production.py
│   │   │   └── test.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── apps/
│   │   ├── accounts/
│   │   ├── core/
│   │   ├── events/
│   │   ├── companies/
│   │   ├── candidates/
│   │   ├── sessions/
│   │   ├── matching/
│   │   ├── notifications/
│   │   └── analytics/
│   ├── templates/
│   ├── static/
│   ├── media/
│   └── tests/
├── deploy/
├── docs/
├── requirements/
│   ├── base.txt
│   ├── development.txt
│   ├── production.txt
│   └── test.txt
├── .env.example
├── .gitignore
├── manage.py
├── pytest.ini
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.12+
- PostgreSQL 14+ (optional for development)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd employment-fair-backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   
   # On Windows
   venv\Scripts\activate
   
   # On Linux/macOS
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements/development.txt
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run migrations**
   ```bash
   python manage.py migrate
   ```

6. **Create superuser**
   ```bash
   python manage.py createsuperuser
   ```

7. **Run development server**
   ```bash
   python manage.py runserver
   ```

### API Documentation

Once the server is running, access the API documentation at:
- Swagger UI: http://localhost:8000/api/docs/
- ReDoc: http://localhost:8000/api/redoc/
- OpenAPI Schema: http://localhost:8000/api/schema/

### Running Tests

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=backend --cov-report=html

# Run specific test markers
pytest -m unit
pytest -m integration
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/login/` - User login
- `POST /api/v1/auth/logout/` - User logout
- `POST /api/v1/auth/refresh/` - Refresh token

### Users
- `GET /api/v1/users/me/` - Current user profile
- `PUT /api/v1/users/me/` - Update profile

### Events
- `GET /api/v1/events/` - List events
- `GET /api/v1/events/{id}/` - Event details

### Companies
- `GET /api/v1/companies/` - List companies
- `GET /api/v1/companies/{id}/` - Company details

### Jobs
- `GET /api/v1/jobs/` - List jobs
- `POST /api/v1/jobs/{id}/apply/` - Apply to job

For full API documentation, see [API_REQUIREMENTS.md](docs/API_REQUIREMENTS.md).

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DJANGO_SETTINGS_MODULE` | Django settings module | `backend.config.settings.development` |
| `DJANGO_SECRET_KEY` | Secret key for Django | - |
| `DB_NAME` | Database name | `employment_fair` |
| `DB_USER` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | - |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `ALLOWED_HOSTS` | Allowed hosts (comma-separated) | `localhost,127.0.0.1` |
| `CORS_ALLOWED_ORIGINS` | CORS origins (comma-separated) | - |

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.