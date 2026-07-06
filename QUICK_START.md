# USAM Employment Fair - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Python 3.10+
- PostgreSQL 14+
- pip

### Step 1: Database Setup
```bash
# Create PostgreSQL database
psql -U postgres
CREATE DATABASE usam_employment_fair;
\q
```

### Step 2: Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Edit .env and set:
# - SECRET_KEY (generate a secure random key)
# - DB_NAME=usam_employment_fair
# - DB_USER=your_postgres_user
# - DB_PASSWORD=your_postgres_password
```

### Step 3: Run Automated Setup
```bash
# Run the setup script (handles everything)
python setup.py
```

### Step 4: Start Development Server
```bash
python manage.py runserver
```

### Step 5: Access the Application
- **API Docs**: http://localhost:8000/api/docs/
- **Admin Panel**: http://localhost:8000/admin/
- **Health Check**: http://localhost:8000/health/

---

## 📚 API Endpoints

### Authentication
```
POST   /api/v1/auth/register/          - Register new user
POST   /api/v1/auth/login/             - Login
POST   /api/v1/auth/logout/            - Logout
POST   /api/v1/auth/token/refresh/     - Refresh JWT token
```

### User Profile
```
GET    /api/v1/users/profile/          - Get current user profile
PATCH  /api/v1/users/profile/          - Update profile
DELETE /api/v1/users/profile/          - Delete account (soft delete)
POST   /api/v1/users/avatar/           - Upload avatar
POST   /api/v1/users/change-password/  - Change password
```

### Events
```
GET    /api/v1/events/                 - List all events
GET    /api/v1/events/{slug}/          - Get event details
GET    /api/v1/events/{slug}/sessions/ - List event sessions
```

### Companies
```
GET    /api/v1/companies/              - List companies
GET    /api/v1/companies/{uuid}/       - Company details
GET    /api/v1/companies/{uuid}/jobs/  - Company jobs
GET    /api/v1/companies/jobs/         - All jobs
```

### Candidates (Authentication Required)
```
GET    /api/v1/candidates/profile/     - Get candidate profile
PATCH  /api/v1/candidates/profile/     - Update profile
POST   /api/v1/candidates/cv/          - Upload CV
GET    /api/v1/candidates/applications/ - List applications
POST   /api/v1/candidates/applications/ - Submit application
GET    /api/v1/candidates/meetings/    - List meetings
GET    /api/v1/candidates/saved-jobs/  - Saved jobs
```

### AI Matching
```
GET    /api/v1/matching/jobs/          - Get job recommendations
GET    /api/v1/matching/companies/     - Get company matches
GET    /api/v1/matching/skill-gap/     - Analyze skill gaps
```

---

## 🧪 Testing

```bash
# Install test dependencies
pip install -r requirements/test.txt

# Run all tests
pytest

# Run with coverage
pytest --cov=backend

# Run specific test file
pytest backend/tests/integration/test_auth.py
```

---

## 🔧 Common Commands

```bash
# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser

# Collect static files
python manage.py collectstatic

# Open Django shell
python manage.py shell

# Check for issues
python manage.py check

# Production deployment check
python manage.py check --deploy
```

---

## 🐛 Troubleshooting

### "Database does not exist"
```bash
psql -U postgres -c "CREATE DATABASE usam_employment_fair;"
```

### "Secret key not set"
Generate a secure key:
```python
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```
Then add it to `.env`:
```
SECRET_KEY=your-generated-key-here
```

### "ModuleNotFoundError"
```bash
pip install -r requirements/base.txt
```

### "Port already in use"
```bash
# Use a different port
python manage.py runserver 8001
```

### "CORS errors"
Check `.env` file:
```
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

---

## 📦 Project Structure

```
employment-fair-backend/
├── backend/
│   ├── apps/
│   │   ├── accounts/      # User authentication & profiles
│   │   ├── events/        # Event management
│   │   ├── companies/     # Company & job management
│   │   ├── candidates/    # Candidate profiles & applications
│   │   ├── matching/      # AI matching system
│   │   ├── notifications/ # Notification system
│   │   ├── analytics/     # Analytics & reporting
│   │   └── core/          # Shared utilities
│   ├── config/
│   │   ├── settings/      # Settings for different environments
│   │   ├── urls.py        # URL routing
│   │   ├── wsgi.py        # WSGI application
│   │   └── asgi.py        # ASGI application
│   └── tests/             # Test suite
├── requirements/          # Dependency files
├── media/                 # User-uploaded files
├── staticfiles/           # Collected static files
├── logs/                  # Application logs
├── manage.py              # Django management script
├── setup.py               # Automated setup script
└── .env                   # Environment configuration
```

---

## 🎯 Next Steps

1. **Explore the API**: Open http://localhost:8000/api/docs/
2. **Create test data**: Use the admin panel or API
3. **Run tests**: `pytest` to verify everything works
4. **Read the docs**: Check `docs/` folder for detailed documentation
5. **Configure AI features**: Set AWS credentials in `.env` (optional)

---

## 📞 Need Help?

- **Documentation**: See `README.md` and `docs/` folder
- **Production Deployment**: See `PRODUCTION_CHECKLIST.md`
- **API Reference**: http://localhost:8000/api/docs/
- **Admin Panel**: http://localhost:8000/admin/

---

## ✨ Features

- ✅ JWT Authentication
- ✅ Role-based Access Control
- ✅ RESTful API Design
- ✅ OpenAPI Documentation
- ✅ AI-Powered Matching
- ✅ File Upload Support
- ✅ Rate Limiting
- ✅ CORS Configuration
- ✅ Custom Admin Interface
- ✅ Multi-language Support

---

**Ready to build something amazing!** 🚀
