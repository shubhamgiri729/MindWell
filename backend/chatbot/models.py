from django.conf import settings
from django.db import models


class ChatMessage(models.Model):
    """One student message and the bot's reply. Chat text is private to the
    student: no counselor/admin endpoint exposes it (admins only get a count)."""
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="chat_messages")
    message = models.TextField()
    response = models.TextField()
    concern_level = models.CharField(max_length=20, default="Low")  # Low / Moderate / High
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"{self.student} — {self.concern_level} — {self.created_at:%Y-%m-%d}"
