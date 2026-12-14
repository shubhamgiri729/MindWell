from django.urls import path

from . import views

# Include this under "api/" in the project's root urls.py, e.g.:
#   path("api/", include("students.urls"))
# so the final routes match the spec exactly: /api/mood, /api/mood/history, etc.
urlpatterns = [
    path("mood", views.MoodCheckInView.as_view(), name="mood-checkin"),
    path("mood/history", views.MoodHistoryView.as_view(), name="mood-history"),
    path("journal", views.JournalListCreateView.as_view(), name="journal-list-create"),
    path("assessment", views.AssessmentSubmitView.as_view(), name="assessment-submit"),
    path("assessment/latest", views.AssessmentLatestView.as_view(), name="assessment-latest"),
    path("student/summary", views.StudentSummaryView.as_view(), name="student-summary"),
]
