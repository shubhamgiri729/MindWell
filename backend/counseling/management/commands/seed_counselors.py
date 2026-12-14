from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from accounts.models import Profile
from counseling.models import CounselorProfile

DEMO_PASSWORD = "counselor123"

# (email/username, display name, specialization, available)
DEMO_COUNSELORS = [
    ("sharma@mindwell.local", "Dr. Sharma", "Student Wellness", True),
    ("mehta@mindwell.local", "Dr. Mehta", "Stress & Academic Support", True),
    ("patil@mindwell.local", "Dr. Patil", "Psychological Support", False),
]


class Command(BaseCommand):
    help = (
        "Create (or refresh) three DEMO counselor accounts so the counselor list isn't empty. "
        "Safe to run more than once. Existing users are never deleted; an existing demo "
        "counselor keeps its current password."
    )

    def handle(self, *args, **options):
        User = get_user_model()
        for email, name, specialization, available in DEMO_COUNSELORS:
            user, created = User.objects.get_or_create(
                username=email, defaults={"email": email, "first_name": name}
            )
            if created:
                user.set_password(DEMO_PASSWORD)
                user.save()
            Profile.objects.update_or_create(user=user, defaults={"role": Profile.COUNSELOR})
            CounselorProfile.objects.update_or_create(
                user=user, defaults={"specialization": specialization, "available": available}
            )
            self.stdout.write(f"{'created' if created else 'exists '}  {email}")
        self.stdout.write(self.style.SUCCESS(f"Demo counselors ready. Password for new ones: {DEMO_PASSWORD}"))
