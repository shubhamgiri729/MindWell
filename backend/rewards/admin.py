from django.contrib import admin
from .models import Badge, PointTransaction, RewardProfile, StudentBadge


@admin.register(RewardProfile)
class RewardProfileAdmin(admin.ModelAdmin):
    list_display = ("student", "total_points", "current_streak", "longest_streak", "last_activity_date")
    search_fields = ("student__username", "student__email")


@admin.register(PointTransaction)
class PointTransactionAdmin(admin.ModelAdmin):
    list_display = ("student", "activity_type", "description", "points", "created_at")
    list_filter = ("activity_type", "created_at")
    search_fields = ("student__username", "description", "event_key")
    readonly_fields = ("student", "event_key", "activity_type", "description", "points", "created_at")


@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    list_display = ("name", "key", "icon")
    search_fields = ("name", "key")


@admin.register(StudentBadge)
class StudentBadgeAdmin(admin.ModelAdmin):
    list_display = ("student", "badge", "earned_at")
    list_filter = ("badge", "earned_at")
