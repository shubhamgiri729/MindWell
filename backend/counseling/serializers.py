from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import serializers

from .models import Appointment, EmergencyAlert

User = get_user_model()

DEFAULT_SPECIALIZATION = "Student Wellness"


def display_name(user):
    """Same rule as accounts.serializers.user_payload()."""
    return user.first_name or user.username


def counselor_payload(user):
    profile = getattr(user, "counselor_profile", None)
    return {
        "id": user.id,
        "name": display_name(user),
        "specialization": profile.specialization if profile else DEFAULT_SPECIALIZATION,
        "available": profile.available if profile else True,
    }


class AppointmentSerializer(serializers.ModelSerializer):
    student_id = serializers.IntegerField(read_only=True)
    student_name = serializers.SerializerMethodField()
    counselor_id = serializers.IntegerField(read_only=True)
    counselor_name = serializers.SerializerMethodField()

    class Meta:
        model = Appointment
        fields = [
            "id", "student_id", "student_name", "counselor_id", "counselor_name",
            "appointment_date", "appointment_time", "reason", "status", "created_at",
        ]
        read_only_fields = fields

    def get_student_name(self, obj):
        return display_name(obj.student)

    def get_counselor_name(self, obj):
        return display_name(obj.counselor)


class BookAppointmentSerializer(serializers.Serializer):
    counselor_id = serializers.IntegerField()
    appointment_date = serializers.DateField()
    appointment_time = serializers.RegexField(r"^([01]\d|2[0-3]):[0-5]\d$", error_messages={"invalid": "Time must be HH:MM (24-hour)."})
    reason = serializers.CharField(required=False, allow_blank=True, max_length=1000, default="")

    def validate_appointment_date(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError("Appointment date can't be in the past.")
        return value

    def validate_counselor_id(self, value):
        counselor = (
            User.objects.filter(id=value, is_active=True, profile__role="Counselor")
            .select_related("counselor_profile")
            .first()
        )
        if counselor is None:
            raise serializers.ValidationError("Counselor not found.")
        if not counselor_payload(counselor)["available"]:
            raise serializers.ValidationError("This counselor isn't taking appointments right now.")
        self.context["counselor"] = counselor
        return value


class AppointmentStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[s for s, _ in Appointment.STATUS_CHOICES])

    def to_internal_value(self, data):
        # accept "confirmed" as well as "CONFIRMED"
        data = dict(data)
        if isinstance(data.get("status"), str):
            data["status"] = data["status"].upper()
        return super().to_internal_value(data)


class EmergencyAlertSerializer(serializers.ModelSerializer):
    student_id = serializers.IntegerField(read_only=True)
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = EmergencyAlert
        fields = [
            "id", "student_id", "student_name", "alert_type", "message", "severity",
            "status", "created_at", "resolved_at",
        ]
        read_only_fields = fields

    def get_student_name(self, obj):
        return display_name(obj.student)


class CreateAlertSerializer(serializers.Serializer):
    """Students may only supply an optional message. alert_type, severity
    and status are always set by the server so they can't be spoofed.
    """
    message = serializers.CharField(required=False, allow_blank=True, max_length=500)
