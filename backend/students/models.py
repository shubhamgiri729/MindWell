from django.conf import settings
from django.db import models


class MoodEntry(models.Model):
    """One mood check-in. In practice we only want one 'live' entry per
    student per day, so the view does a get-or-update on (student, date)
    rather than blindly inserting — see views.MoodCheckInView.
    """
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mood_entries")
    mood_value = models.IntegerField()  # 1-5 scale, validated in the serializer
    date = models.DateField(auto_now_add=True)

    class Meta:
        ordering = ["date"]
        # Belt-and-braces: even if the view logic is ever bypassed, the DB
        # won't allow two rows for the same student on the same day.
        constraints = [
            models.UniqueConstraint(fields=["student", "date"], name="one_mood_entry_per_student_per_day")
        ]

    def __str__(self):
        return f"{self.student} — {self.date} — {self.mood_value}"


class JournalEntry(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="journal_entries")
    text = models.TextField()
    mood_label = models.CharField(max_length=20)
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"{self.student} — {self.date:%Y-%m-%d} — {self.text[:30]}"


class Assessment(models.Model):
    LOW, MODERATE, HIGH = "Low", "Moderate", "High"
    RISK_CHOICES = [(LOW, "Low"), (MODERATE, "Moderate"), (HIGH, "High")]

    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="assessments")
    answers_json = models.JSONField()  # the raw 9 answers, 0-3 each — kept for audit / re-scoring
    score = models.IntegerField()  # 0-27, computed server-side
    risk_level = models.CharField(max_length=10, choices=RISK_CHOICES)
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"{self.student} — {self.date:%Y-%m-%d} — {self.risk_level} ({self.score})"



class StressResult(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="stress_results"
    )

    final_stress_level = models.CharField(
        max_length=50
    )

    confidence = models.FloatField(
        null=True,
        blank=True
    )

    date = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return (
            f"{self.student.username} - "
            f"{self.final_stress_level}"
        )
