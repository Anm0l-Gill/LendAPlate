import os
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from api.models import AppUser

User = get_user_model()

class Command(BaseCommand):
    help = 'Creates an admin user if it does not exist'

    def handle(self, *args, **options):
        # Get admin credentials from environment variables
        admin_username = os.environ.get('ADMIN_USERNAME', 'admin')
        admin_password = os.environ.get('ADMIN_PASSWORD', 'admin123')
        admin_email = os.environ.get('ADMIN_EMAIL', 'admin@lendaplate.com')
        admin_first_name = os.environ.get('ADMIN_FIRST_NAME', 'Admin')
        admin_last_name = os.environ.get('ADMIN_LAST_NAME', 'User')
        admin_phone = os.environ.get('ADMIN_PHONE', '+1234567890')

        # Check if Django User already exists
        if User.objects.filter(username=admin_username).exists():
            self.stdout.write(self.style.WARNING(f'Django admin user "{admin_username}" already exists'))
        else:
            # Create Django User for authentication
            user = User.objects.create_superuser(
                username=admin_username,
                email=admin_email,
                password=admin_password,
                first_name=admin_first_name,
                last_name=admin_last_name,
            )
            self.stdout.write(self.style.SUCCESS(f'Django superuser "{admin_username}" created successfully'))

        # Check if AppUser profile exists
        if AppUser.objects.filter(username=admin_username).exists():
            self.stdout.write(self.style.WARNING(f'AppUser admin profile "{admin_username}" already exists'))
        else:
            # Create AppUser profile
            AppUser.objects.create(
                user_role='admin',
                first_name=admin_first_name,
                last_name=admin_last_name,
                email_address=admin_email,
                username=admin_username,
                phone_number=admin_phone,
                password='***',  # Not used for auth, Django User handles that
            )
            self.stdout.write(self.style.SUCCESS(f'AppUser admin profile "{admin_username}" created successfully'))

        self.stdout.write(self.style.SUCCESS('Admin user setup complete!'))