"""
Setup script for USAM Employment Fair Backend
Handles database creation, migrations, and initial setup
"""
import os
import sys
import subprocess
from pathlib import Path

def run_command(command, description):
    """Run a command and handle errors."""
    print(f"\n{'='*60}")
    print(f"📋 {description}")
    print(f"{'='*60}")
    try:
        result = subprocess.run(
            command,
            shell=True,
            check=True,
            text=True,
            capture_output=True
        )
        print(result.stdout)
        if result.stderr:
            print(f"⚠️ Warnings: {result.stderr}")
        print(f"✅ {description} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error during {description}:")
        print(e.stdout)
        print(e.stderr)
        return False


def main():
    print("\n" + "="*60)
    print("🚀 USAM Employment Fair Backend Setup")
    print("="*60)

    # Check if .env exists
    if not Path('.env').exists():
        print("\n❌ Error: .env file not found!")
        print("📝 Please copy .env.example to .env and configure it:")
        print("   cp .env.example .env")
        sys.exit(1)

    # Check Python version
    if sys.version_info < (3, 10):
        print(f"\n❌ Error: Python 3.10+ required, but found {sys.version}")
        sys.exit(1)

    print("\n✅ .env file found")
    print(f"✅ Python {sys.version_info.major}.{sys.version_info.minor} detected")

    # Create logs directory
    Path('logs').mkdir(exist_ok=True)
    print("✅ Logs directory created")

    # Create media directories
    media_dirs = [
        'media/avatars',
        'media/cvs',
        'media/companies/logos',
        'media/companies/covers',
        'media/events/covers',
        'media/speakers',
    ]
    for dir_path in media_dirs:
        Path(dir_path).mkdir(parents=True, exist_ok=True)
    print("✅ Media directories created")

    # Install dependencies
    if not run_command("pip install -r requirements/base.txt", "Installing Python dependencies"):
        sys.exit(1)

    # Create migrations
    if not run_command("python manage.py makemigrations", "Creating migrations"):
        print("⚠️ Warning: Migration creation had issues, but continuing...")

    # Run migrations
    if not run_command("python manage.py migrate", "Running database migrations"):
        print("\n❌ Migration failed! Common issues:")
        print("   1. Database doesn't exist - create it first:")
        print("      psql -U postgres -c 'CREATE DATABASE usam_employment_fair;'")
        print("   2. Database credentials incorrect - check .env file")
        print("   3. PostgreSQL not running - start the service")
        sys.exit(1)

    # Collect static files
    run_command("python manage.py collectstatic --noinput", "Collecting static files")

    # Create superuser prompt
    print("\n" + "="*60)
    print("👤 Admin User Setup")
    print("="*60)
    create_admin = input("Would you like to create an admin user? (y/n): ").lower()
    if create_admin == 'y':
        run_command("python manage.py createsuperuser", "Creating admin user")

    # Final checks
    print("\n" + "="*60)
    print("🔍 Running System Checks")
    print("="*60)
    run_command("python manage.py check", "System check")

    print("\n" + "="*60)
    print("✅ Setup Complete!")
    print("="*60)
    print("\n📚 Next steps:")
    print("   1. Start development server:")
    print("      python manage.py runserver")
    print("\n   2. Access admin panel:")
    print("      http://localhost:8000/admin/")
    print("\n   3. View API documentation:")
    print("      http://localhost:8000/api/docs/")
    print("\n   4. Health check:")
    print("      http://localhost:8000/health/")
    print("\n" + "="*60)


if __name__ == '__main__':
    main()
