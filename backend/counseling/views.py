from datetime import timedelta

from django.contrib.auth import get_user_model
from django.http import Http404
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from students.models import Assessment

from .models import Appointment, EmergencyAlert
from .permissions import (
    ADMIN,
    COUNSELOR,
    IsCounselorOrAdmin,
    IsStudentRole,
    role_of,
)
from .serializers import (
    AppointmentSerializer,
    AppointmentStatusSerializer,
    BookAppointmentSerializer,
    CreateAlertSerializer,
    EmergencyAlertSerializer,
    counselor_payload,
    display_name,
)

User = get_user_model()


# If a student already has an OPEN alert newer than this, pressing the
# emergency button again returns that alert instead of piling up duplicates.
ALERT_DEDUPE_WINDOW = timedelta(minutes=5)


# ============================ COUNSELOR DIRECTORY ============================

class CounselorListView(APIView):
    """
    GET /api/counselors

    Every active user whose role is Counselor.

    CounselorProfile adds specialization and availability.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        users = (
            User.objects
            .filter(
                is_active=True,
                profile__role=COUNSELOR,
            )
            .select_related("counselor_profile")
            .order_by("first_name", "username")
        )

        return Response(
            [counselor_payload(user) for user in users]
        )


# ================================ APPOINTMENTS ===============================

class AppointmentCreateView(APIView):
    """
    POST /api/appointments

    Example:
    {
        "counselor_id": 3,
        "appointment_date": "2026-10-02",
        "appointment_time": "15:30",
        "reason": "Need help with stress"
    }

    The student is always request.user.
    """

    permission_classes = [IsStudentRole]

    def post(self, request):
        serializer = BookAppointmentSerializer(
            data=request.data,
            context={},
        )

        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        appointment = Appointment.objects.create(
            student=request.user,
            counselor=serializer.context["counselor"],
            appointment_date=data["appointment_date"],
            appointment_time=data["appointment_time"],
            reason=data.get("reason", ""),
        )

        return Response(
            AppointmentSerializer(appointment).data,
            status=status.HTTP_201_CREATED,
        )


class MyAppointmentsView(APIView):
    """
    GET /api/appointments/mine

    Appointments belonging to the logged-in student.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        rows = (
            Appointment.objects
            .filter(student=request.user)
            .select_related("student", "counselor")
        )

        return Response(
            AppointmentSerializer(
                rows,
                many=True,
            ).data
        )


class CounselorAppointmentsView(APIView):
    """
    GET /api/appointments/counselor

    Counselor:
        sees their own appointments.

    Admin:
        sees everyone's appointments.
    """

    permission_classes = [IsCounselorOrAdmin]

    def get(self, request):
        rows = (
            Appointment.objects
            .select_related("student", "counselor")
        )

        if role_of(request.user) != ADMIN:
            rows = rows.filter(
                counselor=request.user
            )

        return Response(
            AppointmentSerializer(
                rows,
                many=True,
            ).data
        )


class AppointmentStatusView(APIView):
    """
    PATCH /api/appointments/<id>/status

    Assigned counselor/admin:
        can change appointment status.

    Student:
        can only cancel their own appointment.

    Everyone else:
        receives 404.
    """

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        appointment = (
            Appointment.objects
            .select_related("student", "counselor")
            .filter(pk=pk)
            .first()
        )

        role = role_of(request.user)

        is_staff_owner = (
            role == ADMIN
            or (
                role == COUNSELOR
                and appointment is not None
                and appointment.counselor_id == request.user.id
            )
        )

        is_student_owner = (
            appointment is not None
            and appointment.student_id == request.user.id
        )

        if appointment is None or not (
            is_staff_owner or is_student_owner
        ):
            raise Http404

        serializer = AppointmentStatusSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        new_status = serializer.validated_data["status"]

        if (
            not is_staff_owner
            and new_status != Appointment.CANCELLED
        ):
            return Response(
                {
                    "detail": (
                        "Students can only cancel "
                        "their own appointments."
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        appointment.status = new_status

        appointment.save(
            update_fields=["status"]
        )

        return Response(
            AppointmentSerializer(appointment).data
        )


# ================================= RISK QUEUE ================================

RISK_RANK = {
    "Critical": 0,
    "High": 1,
    "Moderate": 2,
    "Medium": 2,
    "Low": 3,
}


class RiskQueueView(APIView):
    """
    GET /api/risk-queue

    Counselor/Admin risk queue.

    IMPORTANT:
    This uses the student's latest FINAL StressResult.

    It does NOT use the raw Assessment table.

    Returned information:
        - student_id
        - student_name
        - final stress level
        - risk level
        - confidence
        - date

    Journal text and raw assessment answers are never returned.
    """

    permission_classes = [IsCounselorOrAdmin]

    def get(self, request):
        students = (
            User.objects
            .filter(
                profile__role="Student",
                stress_results__isnull=False,
            )
            .distinct()
        )

        queue = []

        for student in students:
            # Get the latest FINAL stress result for this student.
            result = (
                student.stress_results
                .order_by("-date")
                .first()
            )

            if result is None:
                continue

            queue.append(
                {
                    "student_id": student.id,
                    "student_name": display_name(student),
                    "stress_level": result.final_stress_level,
                    "risk_level": result.final_stress_level,
                    "confidence": result.confidence,
                    "date": result.date,
                }
            )

        def sort_key(item):
            level = str(
                item.get("risk_level") or ""
            ).strip().title()

            risk_rank = RISK_RANK.get(
                level,
                4,
            )

            confidence = (
                item.get("confidence")
                if item.get("confidence") is not None
                else -1
            )

            timestamp = (
                item["date"].timestamp()
                if item.get("date")
                else 0
            )

            return (
                risk_rank,
                -confidence,
                -timestamp,
            )

        queue.sort(
            key=sort_key
        )

        return Response(queue)


# ============================ STUDENT OVERVIEW ===============================

class StudentOverviewView(APIView):
    """
    GET /api/counseling/students/<student_id>/overview/

    Counselor/Admin-only student overview.

    Includes:
        - latest final stress result
        - final stress-result history
        - assessment history
        - appointments
        - emergency alerts

    Journal text is intentionally NOT returned.
    """

    permission_classes = [IsCounselorOrAdmin]

    def get(self, request, student_id):

        # ------------------------------------------------------------------
        # Find student
        # ------------------------------------------------------------------

        student = (
            User.objects
            .filter(
                id=student_id,
                profile__role="Student",
            )
            .first()
        )

        if student is None:
            return Response(
                {
                    "success": False,
                    "error": "Student not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        # ------------------------------------------------------------------
        # FINAL STRESS RESULTS
        # ------------------------------------------------------------------

        stress_results = (
            student.stress_results
            .order_by("-date")
        )

        latest_stress = stress_results.first()

        if latest_stress is not None:
            risk_level = (
                latest_stress.final_stress_level
            )

            stress_level = (
                latest_stress.final_stress_level
            )

            confidence = (
                latest_stress.confidence
            )

            result_date = (
                latest_stress.date
            )

        else:
            risk_level = None
            stress_level = None
            confidence = None
            result_date = None

        stress_history = []

        for result in stress_results:
            stress_history.append(
                {
                    "id": result.id,
                    "risk_level": result.final_stress_level,
                    "stress_level": result.final_stress_level,
                    "confidence": result.confidence,
                    "date": result.date,
                }
            )

        # ------------------------------------------------------------------
        # SELF-ASSESSMENT HISTORY
        # ------------------------------------------------------------------

        assessments = (
            Assessment.objects
            .filter(student=student)
            .order_by("-date")
        )

        assessment_history = []

        for assessment in assessments:
            assessment_history.append(
                {
                    "id": assessment.id,
                    "score": assessment.score,
                    "risk_level": assessment.risk_level,
                    "date": assessment.date,
                }
            )

        # ------------------------------------------------------------------
        # APPOINTMENTS
        # ------------------------------------------------------------------

        appointments = (
            Appointment.objects
            .filter(student=student)
            .order_by(
                "-appointment_date",
                "-appointment_time",
            )
        )

        appointment_history = []

        for appointment in appointments:
            appointment_history.append(
                {
                    "id": appointment.id,
                    "appointment_date": appointment.appointment_date,
                    "appointment_time": appointment.appointment_time,
                    "reason": appointment.reason,
                    "status": appointment.status,
                }
            )

        # ------------------------------------------------------------------
        # EMERGENCY ALERTS
        # ------------------------------------------------------------------

        alerts = (
            EmergencyAlert.objects
            .filter(student=student)
            .order_by("-created_at")
        )

        alert_history = []

        for alert in alerts:
            alert_history.append(
                {
                    "id": alert.id,
                    "alert_type": alert.alert_type,
                    "message": alert.message,
                    "severity": alert.severity,
                    "status": alert.status,
                    "created_at": alert.created_at,
                    "resolved_at": alert.resolved_at,
                }
            )

        # ------------------------------------------------------------------
        # RESPONSE
        # ------------------------------------------------------------------

        return Response(
            {
                "success": True,

                "student_id": student.id,

                "student_name": display_name(
                    student
                ),

                "risk_level": risk_level,

                "stress_level": stress_level,

                "confidence": confidence,

                "date": result_date,

                "stress_results": stress_history,

                "assessments": assessment_history,

                "appointments": appointment_history,

                "alerts": alert_history,
            },
            status=status.HTTP_200_OK,
        )


# ============================== EMERGENCY ALERTS =============================

class AlertListCreateView(APIView):
    """
    GET /api/alerts

    Counselor/Admin:
        sees every alert, with open alerts first.

    Student:
        sees only their own alerts.

    POST /api/alerts

    Student creates an emergency alert.

    Optional body:

    {
        "message": "I need help"
    }

    Everything else is controlled by the server.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        rows = (
            EmergencyAlert.objects
            .select_related("student")
        )

        if role_of(request.user) not in (
            COUNSELOR,
            ADMIN,
        ):
            rows = rows.filter(
                student=request.user
            )

        rows = sorted(
            rows,
            key=lambda alert: (
                alert.status != EmergencyAlert.OPEN,
                -alert.created_at.timestamp(),
            ),
        )

        return Response(
            EmergencyAlertSerializer(
                rows,
                many=True,
            ).data
        )

    def post(self, request):

        if not IsStudentRole().has_permission(
            request,
            self,
        ):
            return Response(
                {
                    "detail": IsStudentRole.message
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = CreateAlertSerializer(
            data=request.data
        )

        serializer.is_valid(
            raise_exception=True
        )

        recent_open = (
            EmergencyAlert.objects
            .filter(
                student=request.user,
                status=EmergencyAlert.OPEN,
                created_at__gte=(
                    timezone.now()
                    - ALERT_DEDUPE_WINDOW
                ),
            )
            .first()
        )

        if recent_open:
            return Response(
                EmergencyAlertSerializer(
                    recent_open
                ).data,
                status=status.HTTP_200_OK,
            )

        kwargs = {}

        if serializer.validated_data.get(
            "message"
        ):
            kwargs["message"] = (
                serializer.validated_data["message"]
            )

        alert = EmergencyAlert.objects.create(
            student=request.user,
            **kwargs,
        )

        return Response(
            EmergencyAlertSerializer(
                alert
            ).data,
            status=status.HTTP_201_CREATED,
        )


class AlertResolveView(APIView):
    """
    PATCH /api/alerts/<id>/resolve

    Counselor/Admin marks an emergency alert as resolved.
    """

    permission_classes = [IsCounselorOrAdmin]

    def patch(self, request, pk):

        alert = (
            EmergencyAlert.objects
            .select_related("student")
            .filter(pk=pk)
            .first()
        )

        if alert is None:
            raise Http404

        if alert.status != EmergencyAlert.RESOLVED:
            alert.status = (
                EmergencyAlert.RESOLVED
            )

            alert.resolved_at = (
                timezone.now()
            )

            alert.resolved_by = request.user

            alert.save(
                update_fields=[
                    "status",
                    "resolved_at",
                    "resolved_by",
                ]
            )

        return Response(
            EmergencyAlertSerializer(
                alert
            ).data
        )