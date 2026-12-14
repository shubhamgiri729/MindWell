from django.contrib import admin

from .models import Appointment, CounselorProfile, EmergencyAlert


@admin.register(CounselorProfile)
class CounselorProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "specialization", "available"]
    list_filter = ["available"]
    search_fields = ["user__username", "user__first_name", "specialization"]


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ["student", "counselor", "appointment_date", "appointment_time", "status"]
    list_filter = ["status", "appointment_date"]
    search_fields = ["student__username", "counselor__username", "reason"]


@admin.register(EmergencyAlert)
class EmergencyAlertAdmin(admin.ModelAdmin):
    list_display = ["student", "alert_type", "severity", "status", "created_at", "resolved_by"]
    list_filter = ["status", "severity"]
    search_fields = ["student__username", "message"]
