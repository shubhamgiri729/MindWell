from django.contrib.auth import get_user_model
from rest_framework.test import APIClient, APITestCase

from accounts.models import Profile
from chatbot.responder import respond
from students.models import Assessment, JournalEntry, MoodEntry

User = get_user_model()


def mk(name, role):
    u = User.objects.create_user(username=f"{name}@x.edu", email=f"{name}@x.edu", password="pw12345", first_name=name)
    Profile.objects.create(user=u, role=role)
    c = APIClient(); c.force_authenticate(user=u)
    return u, c


class ChatbotTests(APITestCase):
    def test_levels(self):
        self.assertEqual(respond("I feel fine")[0], "Low")
        self.assertEqual(respond("I am so overwhelmed")[0], "Moderate")
        self.assertEqual(respond("I want to end my life")[0], "High")
        self.assertEqual(respond("this is a suicidal-free zone")[0], "Low")  # whole-word match only

    def test_chat_and_private_history(self):
        _, s1 = mk("s1", "Student"); _, s2 = mk("s2", "Student"); _, cn = mk("c1", "Counselor")
        r = s1.post("/api/chat", {"message": "I feel hopeless"}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["concern_level"], "Moderate")
        self.assertIn("disclaimer", r.data)
        self.assertEqual(len(s1.get("/api/chat/history").data), 1)
        self.assertEqual(s2.get("/api/chat/history").data, [])
        self.assertEqual(cn.get("/api/chat/history").status_code, 403)  # counselors can't read chats
        self.assertEqual(s1.post("/api/chat", {"message": "  "}, format="json").status_code, 400)
        self.assertEqual(APIClient().post("/api/chat", {"message": "hi"}, format="json").status_code, 401)


class AdminPanelTests(APITestCase):
    def test_admin_only_and_counts_only(self):
        st, sc = mk("st", "Student"); _, cn = mk("cn", "Counselor"); _, ad = mk("ad", "Admin")
        sc.post("/api/chat", {"message": "hello"}, format="json")
        for c in (sc, cn):
            self.assertEqual(c.get("/api/admin/summary").status_code, 403)
            self.assertEqual(c.get("/api/admin/users").status_code, 403)
        r = ad.get("/api/admin/summary")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["users"], 3); self.assertEqual(r.data["chat_messages"], 1)
        users = ad.get("/api/admin/users").data
        self.assertEqual({u["role"] for u in users}, {"Student", "Counselor", "Admin"})
        self.assertFalse(any("password" in u for u in users))


class RewardsTests(APITestCase):
    def test_points_from_own_activity_capped(self):
        st, sc = mk("st", "Student"); other, _ = mk("o", "Student")
        MoodEntry.objects.create(student=st, mood_value=4)
        JournalEntry.objects.create(student=st, text="x", mood_label="Good")
        Assessment.objects.create(student=st, answers_json=[0] * 9, score=0, risk_level="Low")
        MoodEntry.objects.create(student=other, mood_value=1)  # not counted
        r = sc.get("/api/rewards")
        self.assertEqual(r.data["points"], 20)
        self.assertEqual(r.data["breakdown"], {"mood_days": 1, "journal_entries": 1, "assessments": 1})
        for _ in range(12):
            Assessment.objects.create(student=st, answers_json=[0] * 9, score=0, risk_level="Low")
        self.assertEqual(sc.get("/api/rewards").data["points"], 100)
