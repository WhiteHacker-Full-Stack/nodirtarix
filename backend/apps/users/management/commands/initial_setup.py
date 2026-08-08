import os

from django.core.management.base import BaseCommand

from apps.finance.models import FinanceSettings
from apps.landing.models import LandingContent
from apps.users.models import User


class Command(BaseCommand):
    help = "Create production bootstrap records: superuser, finance settings, and landing content."

    def handle(self, *args, **options):
        email = os.getenv("DJANGO_SUPERUSER_EMAIL", "")
        password = os.getenv("DJANGO_SUPERUSER_PASSWORD", "")
        first_name = os.getenv("DJANGO_SUPERUSER_FIRST_NAME", "Admin")
        last_name = os.getenv("DJANGO_SUPERUSER_LAST_NAME", "User")

        if email and password:
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    "first_name": first_name,
                    "last_name": last_name,
                    "is_staff": True,
                    "is_superuser": True,
                    "role": User.Role.TEACHER,
                },
            )
            if created:
                user.set_password(password)
                user.save(update_fields=["password"])
                self.stdout.write(self.style.SUCCESS(f"Created superuser: {email}"))
            else:
                updates = []
                if not user.is_staff:
                    user.is_staff = True
                    updates.append("is_staff")
                if not user.is_superuser:
                    user.is_superuser = True
                    updates.append("is_superuser")
                if updates:
                    user.save(update_fields=updates)
                self.stdout.write(f"Superuser already exists: {email}")
        else:
            self.stdout.write(self.style.WARNING("Skipped superuser creation: DJANGO_SUPERUSER_EMAIL/PASSWORD not set."))

        FinanceSettings.objects.get_or_create(pk=1)
        self.stdout.write(self.style.SUCCESS("Finance settings ready."))

        LandingContent.objects.get_or_create(pk=1)
        self.stdout.write(self.style.SUCCESS("Landing content ready."))
