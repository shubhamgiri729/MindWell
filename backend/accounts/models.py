from django.conf import settings
from django.db import models


class Profile(models.Model):
    """This is a starter auth setup so Student Core can be tested end to
    end with a real logged-in user. Whoever ends up owning the real auth
    system (Member 4, per the original plan) should treat this as a
    reference, not necessarily the final design — in particular, they may
    want a proper custom user model instead of bolting a Profile onto
    Django's default User.
    """
    STUDENT, COUNSELOR, ADMIN = "Student", "Counselor", "Admin"
    ROLE_CHOICES = [(STUDENT, "Student"), (COUNSELOR, "Counselor"), (ADMIN, "Admin")]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default=STUDENT)

    def __str__(self):
        return f"{self.user.get_username()} ({self.role})"
