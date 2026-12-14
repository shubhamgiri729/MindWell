from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone

from .models import PointTransaction, RewardProfile, StudentBadge
from .services import award_activity


class RewardServiceTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="reward_student", password="test-pass")
        self.today = date(2026, 12, 11)

    def test_awards_points_once_per_activity_type_per_day(self):
        award_activity(self.user, "mood", activity_date=self.today)
        award_activity(self.user, "mood", activity_date=self.today)
        profile = RewardProfile.objects.get(student=self.user)
        self.assertEqual(profile.total_points, 5)
        self.assertEqual(PointTransaction.objects.filter(student=self.user).count(), 1)

    def test_multiple_activity_types_award_points_but_only_one_streak_day(self):
        award_activity(self.user, "mood", activity_date=self.today)
        award_activity(self.user, "journal", activity_date=self.today)
        profile = RewardProfile.objects.get(student=self.user)
        self.assertEqual(profile.total_points, 10)
        self.assertEqual(profile.current_streak, 1)

    def test_consecutive_days_and_seven_day_bonus(self):
        for offset in range(7):
            award_activity(self.user, "mood", activity_date=self.today + timedelta(days=offset))
        profile = RewardProfile.objects.get(student=self.user)
        self.assertEqual(profile.current_streak, 7)
        self.assertEqual(profile.longest_streak, 7)
        self.assertEqual(profile.total_points, 7 * 5 + 25)
        self.assertTrue(StudentBadge.objects.filter(student=self.user, badge__key="streak_7").exists())

    def test_missed_day_resets_current_streak_and_preserves_longest(self):
        award_activity(self.user, "mood", activity_date=self.today)
        award_activity(self.user, "mood", activity_date=self.today + timedelta(days=1))
        award_activity(self.user, "mood", activity_date=self.today + timedelta(days=3))
        profile = RewardProfile.objects.get(student=self.user)
        self.assertEqual(profile.current_streak, 1)
        self.assertEqual(profile.longest_streak, 2)

    def test_different_students_have_independent_ledgers(self):
        other = get_user_model().objects.create_user(username="other_student", password="test-pass")
        award_activity(self.user, "assessment", activity_date=self.today)
        award_activity(other, "assessment", activity_date=self.today)
        self.assertEqual(RewardProfile.objects.get(student=self.user).total_points, 15)
        self.assertEqual(RewardProfile.objects.get(student=other).total_points, 15)
