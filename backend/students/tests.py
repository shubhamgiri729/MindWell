from django.contrib.auth import get_user_model
from rest_framework.test import APIClient, APITestCase

from .scoring import score_answers, score_to_risk


class ScoringTests(APITestCase):
    """Pure logic tests — no DB, no auth, no server needed."""

    def test_all_zero_answers_is_low_risk(self):
        answers = [0] * 9
        self.assertEqual(score_answers(answers), 0)
        self.assertEqual(score_to_risk(0), "Low")

    def test_max_answers_is_high_risk(self):
        answers = [3] * 9
        self.assertEqual(score_answers(answers), 27)
        self.assertEqual(score_to_risk(27), "High")

    def test_boundary_thresholds(self):
        # 30% of 27 = 8.1 -> score 8 is still Low, 9 is Moderate
        self.assertEqual(score_to_risk(8), "Low")
        self.assertEqual(score_to_risk(9), "Moderate")
        # 60% of 27 = 16.2 -> score 16 is Moderate, 17 is High
        self.assertEqual(score_to_risk(16), "Moderate")
        self.assertEqual(score_to_risk(17), "High")


class StudentEndpointTests(APITestCase):
    """Exercises the actual endpoints with a fake logged-in user, so this
    module can be tested standalone before Member 4's auth is wired in —
    per the plan, that's expected during Weeks 1-4.
    """

    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(username="test_student", password="pw12345")
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_mood_checkin_then_history(self):
        res = self.client.post("/api/mood", {"mood_value": 4}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["mood_value"], 4)

        # Checking in again same day should UPDATE, not create a second row.
        res2 = self.client.post("/api/mood", {"mood_value": 5}, format="json")
        self.assertEqual(res2.status_code, 200)

        history = self.client.get("/api/mood/history")
        self.assertEqual(len(history.data), 1)
        self.assertEqual(history.data[0]["mood_value"], 5)

    def test_mood_checkin_rejects_out_of_range_value(self):
        res = self.client.post("/api/mood", {"mood_value": 9}, format="json")
        self.assertEqual(res.status_code, 400)

    def test_journal_create_and_list(self):
        res = self.client.post(
            "/api/journal",
            {"text": "Rough day, but got through it.", "mood_label": "Okay"},
            format="json",
        )
        self.assertEqual(res.status_code, 201)

        listing = self.client.get("/api/journal")
        self.assertEqual(len(listing.data), 1)
        self.assertEqual(listing.data[0]["mood_label"], "Okay")

    def test_journal_rejects_empty_text(self):
        res = self.client.post("/api/journal", {"text": "   ", "mood_label": "Okay"}, format="json")
        self.assertEqual(res.status_code, 400)

    def test_assessment_submit_computes_risk_server_side(self):
        answers = [3, 3, 3, 3, 3, 3, 0, 0, 0]  # score 18 -> High
        res = self.client.post("/api/assessment", {"answers": answers}, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["score"], 18)
        self.assertEqual(res.data["risk_level"], "High")

        latest = self.client.get("/api/assessment/latest")
        self.assertEqual(latest.data["risk_level"], "High")

    def test_assessment_rejects_wrong_answer_count(self):
        res = self.client.post("/api/assessment", {"answers": [1, 2, 3]}, format="json")
        self.assertEqual(res.status_code, 400)

    def test_student_summary_combines_all_three(self):
        self.client.post("/api/mood", {"mood_value": 3}, format="json")
        self.client.post("/api/journal", {"text": "note", "mood_label": "Okay"}, format="json")
        self.client.post("/api/assessment", {"answers": [1] * 9}, format="json")  # score 9 -> Moderate

        res = self.client.get("/api/student/summary")
        self.assertEqual(res.data["latest_mood"]["mood_value"], 3)
        self.assertEqual(res.data["journal_count"], 1)
        self.assertEqual(res.data["risk_level"], "Moderate")
