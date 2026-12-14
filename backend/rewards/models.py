from django.conf import settings
from django.db import models


class RewardProfile(models.Model):
    """Cached student reward balance and wellness participation streak."""
    student = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reward_profile")
    total_points = models.PositiveIntegerField(default=0)
    current_streak = models.PositiveIntegerField(default=0)
    longest_streak = models.PositiveIntegerField(default=0)
    last_activity_date = models.DateField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.student} — {self.total_points} points"


class PointTransaction(models.Model):
    """Immutable points ledger. event_key makes award requests idempotent."""
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="point_transactions")
    event_key = models.CharField(max_length=120)
    activity_type = models.CharField(max_length=32)
    description = models.CharField(max_length=160)
    points = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        constraints = [models.UniqueConstraint(fields=["student", "event_key"], name="unique_reward_event_per_student")]

    def __str__(self):
        return f"{self.student} — {self.points:+} — {self.description}"


class Badge(models.Model):
    key = models.SlugField(max_length=50, unique=True)
    name = models.CharField(max_length=80)
    description = models.CharField(max_length=180)
    icon = models.CharField(max_length=32, default="award")

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.name


class StudentBadge(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="earned_badges")
    badge = models.ForeignKey(Badge, on_delete=models.CASCADE, related_name="awards")
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-earned_at"]
        constraints = [models.UniqueConstraint(fields=["student", "badge"], name="unique_badge_per_student")]

    def __str__(self):
        return f"{self.student} — {self.badge.name}"
