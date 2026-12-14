from django.urls import path

from . import views

# Included under "api/" in config/urls.py
urlpatterns = [
    path(
        "counselors",
        views.CounselorListView.as_view(),
        name="counselor-list",
    ),

    # Appointments
    path(
        "appointments",
        views.AppointmentCreateView.as_view(),
        name="appointment-create",
    ),
    path(
        "appointments/mine",
        views.MyAppointmentsView.as_view(),
        name="appointment-mine",
    ),
    path(
        "appointments/counselor",
        views.CounselorAppointmentsView.as_view(),
        name="appointment-counselor",
    ),
    path(
        "appointments/<int:pk>/status",
        views.AppointmentStatusView.as_view(),
        name="appointment-status",
    ),

    # Counselor risk queue
    path(
        "risk-queue",
        views.RiskQueueView.as_view(),
        name="risk-queue",
    ),

    # Student overview for counselors/admins
    path(
        "students/<int:student_id>/overview",
        views.StudentOverviewView.as_view(),
        name="student-overview",
    ),

    # Emergency alerts
    path(
        "alerts",
        views.AlertListCreateView.as_view(),
        name="alert-list-create",
    ),
    path(
        "alerts/<int:pk>/resolve",
        views.AlertResolveView.as_view(),
        name="alert-resolve",
    ),
]