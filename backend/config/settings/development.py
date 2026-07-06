from .base import *

DEBUG = True

ALLOWED_HOSTS = ['*']

# Use SQLite for development if desired (or keep PostgreSQL)
# DATABASES = {
#     'default': {
#         'ENGINE': 'django.db.backends.sqlite3',
#         'NAME': BASE_DIR / 'db.sqlite3',
#     }
# }

# Console email backend
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Disable AWS features in development
AWS_BEDROCK_ENABLED = False