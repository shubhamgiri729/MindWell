from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Assessment, JournalEntry, MoodEntry
from rewards.services import award_activity
from .scoring import MAX_SCORE, score_answers, score_to_risk
from .serializers import (
    AssessmentSerializer,
    AssessmentSubmitSerializer,
    JournalEntrySerializer,
    MoodCheckInSerializer,
    MoodEntrySerializer,
)

# NOTE ON AUTH: every view below assumes `request.user` is already the
# logged-in student, set by Member 4's auth middleware (JWT or session —
# confirm which in the Week 1 contract conversation). Until that's wired
# in, hit these with DRF's browsable API / Postman using a test user and
# force_authenticate in tests (see tests.py) rather than waiting on it.


class MoodCheckInView(APIView):
    """POST /api/mood — { "mood_value": 4 }
    Creates today's mood entry, or updates it if the student already
    checked in today (one entry per day, matching the model constraint).
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = MoodCheckInSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        mood_value = serializer.validated_data["mood_value"]

        entry, created = MoodEntry.objects.update_or_create(
            student=request.user,
            date=timezone.localdate(),
            defaults={"mood_value": mood_value},
        )
        if created:
            award_activity(request.user, "mood", object_id=entry.pk, activity_date=entry.date)
        return Response(MoodEntrySerializer(entry).data, status=status.HTTP_200_OK)


class MoodHistoryView(APIView):
    """GET /api/mood/history — last 7 days, oldest first (chart-ready)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        entries = MoodEntry.objects.filter(student=request.user).order_by("-date")[:7]
        entries = list(reversed(entries))
        return Response(MoodEntrySerializer(entries, many=True).data)


class JournalListCreateView(APIView):
    """GET /api/journal — newest first.
    POST /api/journal — { "text": "...", "mood_label": "Okay" }
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        entries = JournalEntry.objects.filter(student=request.user)
        return Response(JournalEntrySerializer(entries, many=True).data)

    def post(self, request):
        serializer = JournalEntrySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        entry = serializer.save(student=request.user)
        award_activity(request.user, "journal", object_id=entry.pk, activity_date=timezone.localdate(entry.date))
        return Response(JournalEntrySerializer(entry).data, status=status.HTTP_201_CREATED)


class AssessmentSubmitView(APIView):
    """POST /api/assessment — { "answers": [0,1,2,0,3,1,2,0,1] }
    Scoring happens here, server-side, on purpose: a student could tamper
    with a client-computed risk level, and Member 3's counselor queue
    needs to trust this number.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = AssessmentSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        answers = serializer.validated_data["answers"]

        score = score_answers(answers)
        risk_level = score_to_risk(score)

        assessment = Assessment.objects.create(
            student=request.user,
            answers_json=answers,
            score=score,
            risk_level=risk_level,
        )
        award_activity(request.user, "assessment", object_id=assessment.pk, activity_date=timezone.localdate(assessment.date))
        data = AssessmentSerializer(assessment).data
        data["max_score"] = MAX_SCORE  # constant, not stored on the model
        return Response(data, status=status.HTTP_201_CREATED)


class AssessmentLatestView(APIView):
    """GET /api/assessment/latest — most recent result, or 204 if none yet."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        assessment = Assessment.objects.filter(student=request.user).first()  # default ordering is -date
        if not assessment:
            return Response(status=status.HTTP_204_NO_CONTENT)
        data = AssessmentSerializer(assessment).data
        data["max_score"] = MAX_SCORE
        return Response(data)


class StudentSummaryView(APIView):
    """GET /api/student/summary — combined endpoint for the Overview page:
    latest mood, journal count, current risk. One round trip instead of three.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        latest_mood = MoodEntry.objects.filter(student=request.user).order_by("-date").first()
        journal_count = JournalEntry.objects.filter(student=request.user).count()
        latest_assessment = Assessment.objects.filter(student=request.user).first()

        return Response({
            "latest_mood": MoodEntrySerializer(latest_mood).data if latest_mood else None,
            "journal_count": journal_count,
            "risk_level": latest_assessment.risk_level if latest_assessment else None,
        })
