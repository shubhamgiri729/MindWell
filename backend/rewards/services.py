from datetime import timedelta

from django.db import IntegrityError, transaction
from django.utils import timezone

from .models import Badge, PointTransaction, RewardProfile, StudentBadge

# Participation rewards only. Mood values and stress/risk outcomes never affect points.
ACTIVITY_POINTS = {"mood": 5, "journal": 5, "assessment": 15}
ACTIVITY_LABELS = {
    "mood": "Daily mood check-in",
    "journal": "Wellness journal entry",
    "assessment": "Completed self-assessment",
}
STREAK_MILESTONES = {7: 25, 15: 50}
BADGES = {
    "first_checkin": ("First Check-in", "Completed your first daily mood check-in.", "calendar-check"),
    "streak_7": ("7-Day Wellness Champion", "Showed up for your wellbeing seven days in a row.", "flame"),
    "streak_15": ("15-Day Wellness Champion", "Built a 15-day wellness participation streak.", "trophy"),
    "assessment_achiever": ("Assessment Achiever", "Completed a self-assessment.", "clipboard-check"),
    "journal_explorer": ("Journal Explorer", "Added a wellness journal entry.", "book-heart"),
}


def _award_badge(student, key):
    name, description, icon = BADGES[key]
    badge, _ = Badge.objects.get_or_create(
        key=key,
        defaults={"name": name, "description": description, "icon": icon},
    )
    StudentBadge.objects.get_or_create(student=student, badge=badge)


def _record_points(student, profile, event_key, activity_type, description, points):
    """Create one ledger row and update balance only when it is genuinely new."""
    try:
        with transaction.atomic():
            row = PointTransaction.objects.create(
                student=student,
                event_key=event_key,
                activity_type=activity_type,
                description=description,
                points=points,
            )
    except IntegrityError:
        return False
    profile.total_points = max(0, profile.total_points + points)
    profile.save(update_fields=["total_points", "updated_at"])
    return True


def award_activity(student, activity_type, object_id=None, activity_date=None):
    """Award a qualifying activity once, update one daily streak, and grant milestones.

    The API views call this only after successfully saving the underlying activity.
    Calendar days use Django's configured local timezone (Asia/Kolkata in this app).
    """
    if activity_type not in ACTIVITY_POINTS:
        return
    day = activity_date or timezone.localdate()
    with transaction.atomic():
        profile, _ = RewardProfile.objects.get_or_create(student=student)
        profile = RewardProfile.objects.select_for_update().get(pk=profile.pk)

        # A single reward per activity category per local day; retries and repeated
        # mood updates cannot create duplicate points.
        event_key = f"{activity_type}:{day.isoformat()}"
        awarded = _record_points(
            student, profile, event_key, activity_type,
            ACTIVITY_LABELS[activity_type], ACTIVITY_POINTS[activity_type],
        )
        if not awarded:
            return

        # First qualifying activity of a calendar day advances the streak once.
        if profile.last_activity_date != day:
            if profile.last_activity_date == day - timedelta(days=1):
                profile.current_streak += 1
            else:
                profile.current_streak = 1
            profile.last_activity_date = day
            profile.longest_streak = max(profile.longest_streak, profile.current_streak)
            profile.save(update_fields=["current_streak", "longest_streak", "last_activity_date", "updated_at"])

            if profile.current_streak in STREAK_MILESTONES:
                milestone = profile.current_streak
                _record_points(
                    student, profile, f"streak-milestone:{milestone}", "streak_bonus",
                    f"{milestone}-day consistency bonus", STREAK_MILESTONES[milestone],
                )
                _award_badge(student, f"streak_{milestone}")

        if activity_type == "mood":
            _award_badge(student, "first_checkin")
        elif activity_type == "assessment":
            _award_badge(student, "assessment_achiever")
        elif activity_type == "journal":
            _award_badge(student, "journal_explorer")


def reward_summary(student):
    profile, _ = RewardProfile.objects.get_or_create(student=student)
    transactions = PointTransaction.objects.filter(student=student)
    earned_badges = StudentBadge.objects.filter(student=student).select_related("badge")
    last_30_days = transactions.filter(created_at__gte=timezone.now() - timedelta(days=30))
    breakdown = {key: last_30_days.filter(activity_type=key).count() for key in ACTIVITY_POINTS}
    return {
        "points": profile.total_points,
        "current_streak": profile.current_streak,
        "longest_streak": profile.longest_streak,
        "last_activity_date": profile.last_activity_date,
        "next_milestone": next((m for m in STREAK_MILESTONES if m > profile.current_streak), None),
        "breakdown": breakdown,
        "per_item": ACTIVITY_POINTS,
        "badges": [
            {"key": item.badge.key, "name": item.badge.name, "description": item.badge.description,
             "icon": item.badge.icon, "earned_at": item.earned_at}
            for item in earned_badges
        ],
        "history": [
            {"id": item.id, "activity_type": item.activity_type, "description": item.description,
             "points": item.points, "created_at": item.created_at}
            for item in transactions[:20]
        ],
        "recent_points": sum(last_30_days.values_list("points", flat=True)),
    }
