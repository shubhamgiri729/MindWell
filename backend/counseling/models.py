"""Counselor directory, appointments and emergency alerts.

This app is the "Counselor + Emergency" part of the project (originally
built separately as `welllmind_dj/backend/core`). It has been rewritten to
follow the same conventions as `students/` and `accounts/`:

  * real ForeignKeys to `settings.AUTH_USER_MODEL` (Django's User) instead of
    free-text ids like "STU001" / "C001"
  * roles come from `accounts.Profile.role` (Student / Counselor / Admin)
  * DRF + TokenAuthentication (the request's user is the logged-in person, the
    client never tells the server "who" it is)

It does NOT touch, alter or replace any table owned by `accounts` or
`students` — it only reads `students.Assessment` for the risk queue.
"""
from django.conf import settings
from django.db import models


class CounselorProfile(models.Model):
    """Optional extra details for a user whose accounts.Profile.role is
    'Counselor'. A counselor WITHOUT a row here still shows up in the
    directory (with default specialization/availability) — this table only
    exists so an admin can set a specialization or mark someone unavailable.
    """
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="counselor_profile")
    specialization = models.CharField(max_length=120, blank=True, default="Student Wellness")
    available = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.user.get_username()} — {self.specialization}"


class Appointment(models.Model):
    PENDING, CONFIRMED, CANCELLED, COMPLETED = "PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"
    STATUS_CHOICES = [(s, s.title()) for s in (PENDING, CONFIRMED, CANCELLED, COMPLETED)]

    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="appointments")
    counselor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="counselor_appointments")
    appointment_date = models.DateField()
    appointment_time = models.CharField(max_length=20)  # "HH:MM" as sent by the <input type="time">
    reason = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return f"{self.student} → {self.counselor} on {self.appointment_date} {self.appointment_time} ({self.status})"


class EmergencyAlert(models.Model):
    OPEN, RESOLVED = "OPEN", "RESOLVED"
    STATUS_CHOICES = [(OPEN, "Open"), (RESOLVED, "Resolved")]

    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="emergency_alerts")
    alert_type = models.CharField(max_length=30, default="EMERGENCY")
    message = models.TextField(blank=True, default="Student requested emergency support.")
    severity = models.CharField(max_length=20, default="HIGH")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=OPEN)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    resolved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="resolved_alerts"
    )

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return f"{self.alert_type} from {self.student} ({self.status})"
