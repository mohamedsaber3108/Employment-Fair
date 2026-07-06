# Production Deployment Checklist

## ✅ Pre-Deployment Checks

### 1. Environment Configuration
- [ ] `.env` file configured for production
- [ ] `SECRET_KEY` is strong (50+ random characters)
- [ ] `DEBUG=False` in production
- [ ] `ALLOWED_HOSTS` set to your domain(s)
- [ ] Database credentials are secure
- [ ] AWS credentials configured (if using AI features)
- [ ] Email SMTP credentials configured

### 2. Database
- [ ] PostgreSQL database created
- [ ] Migrations applied: `python manage.py migrate`
- [ ] Database backups configured
- [ ] Connection pooling configured (pgBouncer recommended)

### 3. Static & Media Files
- [ ] Static files collected: `python manage.py collectstatic`
- [ ] Media directory permissions set correctly
- [ ] CDN configured for static/media files (optional but recommended)

### 4. Security
- [ ] `SECURE_SSL_REDIRECT=True`
- [ ] `SESSION_COOKIE_SECURE=True`
- [ ] `CSRF_COOKIE_SECURE=True`
- [ ] `SECURE_HSTS_SECONDS=31536000`
- [ ] CORS origins limited to frontend domain only
- [ ] Admin URL changed from `/admin/` to secret path
- [ ] Rate limiting configured
- [ ] Firewall rules in place

### 5. Performance
- [ ] Redis/Memcached configured for caching
- [ ] Database indexes created (already in models)
- [ ] Gunicorn/uWSGI configured with workers
- [ ] Nginx reverse proxy configured
- [ ] Static file compression enabled (WhiteNoise configured)

### 6. Monitoring & Logging
- [ ] Sentry or error tracking service configured
- [ ] Application logs configured
- [ ] Database query logging reviewed
- [ ] Health check endpoint tested: `/health/`
- [ ] Uptime monitoring service configured

### 7. Backup & Recovery
- [ ] Database backup script scheduled (daily)
- [ ] Media files backup configured
- [ ] Disaster recovery plan documented
- [ ] Backup restoration tested

### 8. Testing
- [ ] All tests passing: `pytest`
- [ ] Load testing completed
- [ ] Security scan completed
- [ ] API endpoints tested
- [ ] Frontend-backend integration tested

### 9. Documentation
- [ ] API documentation accessible: `/api/docs/`
- [ ] README updated
- [ ] Deployment guide written
- [ ] Team trained on deployment process

### 10. Post-Deployment
- [ ] SSL certificate installed and tested
- [ ] Domain DNS configured
- [ ] Email delivery tested
- [ ] File uploads tested
- [ ] Authentication flow tested
- [ ] Admin panel accessible
- [ ] Performance monitoring active
- [ ] Error tracking active

## 🚀 Deployment Commands

```bash
# 1. Pull latest code
git pull origin main

# 2. Activate virtual environment
source venv/bin/activate

# 3. Install/update dependencies
pip install -r requirements/production.txt

# 4. Run migrations
python manage.py migrate

# 5. Collect static files
python manage.py collectstatic --noinput

# 6. Restart application server
sudo systemctl restart gunicorn
sudo systemctl restart nginx

# 7. Verify deployment
python manage.py check --deploy
curl https://yourdom ain.com/health/
```

## 🔧 Recommended Production Stack

### Application Server
- **Gunicorn** with 4-8 workers
- **Supervisor** for process management

### Web Server
- **Nginx** for reverse proxy and static files

### Database
- **PostgreSQL 14+**
- **pgBouncer** for connection pooling

### Caching
- **Redis** for session storage and caching

### File Storage
- **AWS S3** or **DigitalOcean Spaces** for media files

### Monitoring
- **Sentry** for error tracking
- **New Relic** or **DataDog** for APM
- **Uptime Robot** for uptime monitoring

### Email
- **SendGrid** or **AWS SES** for transactional emails

## 🐛 Common Issues & Solutions

### Issue: Database connection errors
**Solution**: Check PostgreSQL is running, credentials in .env are correct, and firewall allows connections

### Issue: Static files not loading
**Solution**: Run `python manage.py collectstatic`, check STATIC_ROOT and Nginx configuration

### Issue: 502 Bad Gateway
**Solution**: Check Gunicorn is running, check Nginx configuration, review application logs

### Issue: CORS errors
**Solution**: Verify `CORS_ALLOWED_ORIGINS` includes your frontend domain

### Issue: 500 Internal Server Error
**Solution**: Check application logs in `logs/django.log`, enable DEBUG temporarily to see detailed error

## 📞 Support

For deployment support, contact the development team or refer to:
- Django Deployment Checklist: https://docs.djangoproject.com/en/stable/howto/deployment/checklist/
- Django REST Framework: https://www.django-rest-framework.org/
