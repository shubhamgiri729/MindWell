from django.contrib.auth import get_user_model
from django.utils import timezone
from django.db.models import Max
from datetime import timedelta
from rest_framework.response import Response
from rest_framework.views import APIView

from chatbot.models import ChatMessage
from counseling.models import Appointment, EmergencyAlert
from counseling.permissions import role_of
from counseling.serializers import display_name
from students.models import Assessment, MoodEntry

from .permissions import IsAdminRole

User = get_user_model()


class AdminSummaryView(APIView):
    """GET /api/admin/summary — platform-wide COUNTS only (no personal content)."""
    permission_classes = [IsAdminRole]

    def get(self, request):
        return Response({
            "users": User.objects.count(),
            "mood_entries": MoodEntry.objects.count(),
            "assessments": Assessment.objects.count(),
            "chat_messages": ChatMessage.objects.count(),
            "appointments": Appointment.objects.count(),
            "emergency_alerts": EmergencyAlert.objects.filter(alert_type="EMERGENCY").count(),
        })


class AdminUserListView(APIView):
    """GET /api/admin/users — read-only account list (name, email, role, active).
    Deliberately no edit/deactivate here, and no journals/chats/scores."""
    permission_classes = [IsAdminRole]

    def get(self, request):
        users = User.objects.select_related("profile").order_by("-id")
        return Response([
            {"id": u.id, "name": display_name(u), "email": u.email or u.username, "role": role_of(u), "active": u.is_active}
            for u in users
        ])


class AdminAnalyticsView(APIView):
    """GET /api/admin/analytics — aggregate analytics used by the MindWell demo.
    No journal text, chat text, or individual assessment answers are returned.
    """
    permission_classes = [IsAdminRole]

    def get(self, request):
        now = timezone.now()
        week_start = now - timedelta(days=7)
        risk_counts = {"Low": 0, "Moderate": 0, "High": 0}
        latest_ids = Assessment.objects.values("student_id").annotate(latest_id=Max("id")).values_list("latest_id", flat=True)
        for level in Assessment.objects.filter(id__in=latest_ids).values_list("risk_level", flat=True):
            if level in risk_counts:
                risk_counts[level] += 1

        weekly = []
        for offset in range(3, -1, -1):
            end = now - timedelta(days=offset * 7)
            start = end - timedelta(days=7)
            weekly.append({
                "week": start.strftime("%d %b"),
                "checkins": MoodEntry.objects.filter(date__gte=start.date(), date__lt=end.date()).count(),
            })

        return Response({
            "risk_distribution": [
                {"name": "Low", "value": risk_counts["Low"]},
                {"name": "Moderate", "value": risk_counts["Moderate"]},
                {"name": "High", "value": risk_counts["High"]},
            ],
            "weekly_checkins": weekly,
            "emergency_alerts_7d": EmergencyAlert.objects.filter(alert_type="EMERGENCY", created_at__gte=week_start).count(),
            "open_emergency_alerts": EmergencyAlert.objects.filter(alert_type="EMERGENCY", status="OPEN").count(),
        })
