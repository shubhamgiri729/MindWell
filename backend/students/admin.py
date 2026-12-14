from django.contrib import admin

from .models import Assessment, JournalEntry, MoodEntry


@admin.register(MoodEntry)
class MoodEntryAdmin(admin.ModelAdmin):
    list_display = ["student", "date", "mood_value"]
    list_filter = ["date"]
    search_fields = ["student__username", "student__email"]


@admin.register(JournalEntry)
class JournalEntryAdmin(admin.ModelAdmin):
    list_display = ["student", "date", "mood_label"]
    list_filter = ["date", "mood_label"]
    search_fields = ["student__username", "student__email", "text"]


@admin.register(Assessment)
class AssessmentAdmin(admin.ModelAdmin):
    list_display = ["student", "date", "score", "risk_level"]
    list_filter = ["risk_level", "date"]
    search_fields = ["student__username", "student__email"]
