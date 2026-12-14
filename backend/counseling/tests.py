from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient, APITestCase

from accounts.models import Profile
from students.models import Assessment

from .models import Appointment, CounselorProfile, EmergencyAlert

User = get_user_model()


def make_user(username, role, name=None):
    user = User.objects.create_user(username=username, email=username, password="pw12345", first_name=name or username)
    Profile.objects.create(user=user, role=role)
    return user


def client_for(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


class CounselingBase(APITestCase):
    def setUp(self):
        self.student = make_user("stu@college.edu", "Student", "Sam Student")
        self.other_student = make_user("stu2@college.edu", "Student", "Riya Student")
        self.counselor = make_user("dr.a@college.edu", "Counselor", "Dr. A")
        self.other_counselor = make_user("dr.b@college.edu", "Counselor", "Dr. B")
        self.admin = make_user("admin@college.edu", "Admin", "Admin")
        self.tomorrow = (timezone.localdate() + timedelta(days=1)).isoformat()

    def book(self, user=None, **overrides):
        payload = {
            "counselor_id": self.counselor.id,
            "appointment_date": self.tomorrow,
            "appointment_time": "15:30",
            "reason": "Exam stress",
            **overrides,
        }
        return client_for(user or self.student).post("/api/appointments", payload, format="json")


class AuthRequiredTests(APITestCase):
    def test_every_endpoint_rejects_anonymous_users(self):
        for method, path in [
            ("get", "/api/counselors"), ("post", "/api/appointments"), ("get", "/api/appointments/mine"),
            ("get", "/api/appointments/counselor"), ("patch", "/api/appointments/1/status"),
            ("get", "/api/risk-queue"), ("get", "/api/alerts"), ("post", "/api/alerts"),
            ("patch", "/api/alerts/1/resolve"),
        ]:
            res = getattr(self.client, method)(path)
            self.assertEqual(res.status_code, 401, f"{method.upper()} {path}")


class CounselorListTests(CounselingBase):
    def test_lists_counselors_with_defaults_and_profile_overrides(self):
        CounselorProfile.objects.create(user=self.other_counselor, specialization="Sleep", available=False)
        res = client_for(self.student).get("/api/counselors")
        self.assertEqual(res.status_code, 200)
        by_name = {c["name"]: c for c in res.data}
        self.assertEqual(set(by_name), {"Dr. A", "Dr. B"})  # students/admin are not listed
        self.assertTrue(by_name["Dr. A"]["available"])
        self.assertEqual(by_name["Dr. A"]["specialization"], "Student Wellness")
        self.assertFalse(by_name["Dr. B"]["available"])
        self.assertEqual(by_name["Dr. B"]["specialization"], "Sleep")


class AppointmentTests(CounselingBase):
    def test_student_can_book_and_sees_it_in_my_appointments(self):
        res = self.book()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["status"], "PENDING")
        self.assertEqual(res.data["counselor_name"], "Dr. A")
        self.assertEqual(res.data["student_id"], self.student.id)

        mine = client_for(self.student).get("/api/appointments/mine")
        self.assertEqual(len(mine.data), 1)
        self.assertEqual(len(client_for(self.other_student).get("/api/appointments/mine").data), 0)

    def test_student_identity_comes_from_login_not_request_body(self):
        res = self.book(student_id=self.other_student.id)
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Appointment.objects.get().student_id, self.student.id)

    def test_counselors_cannot_book_appointments(self):
        self.assertEqual(self.book(user=self.counselor).status_code, 403)

    def test_rejects_bad_input(self):
        yesterday = (timezone.localdate() - timedelta(days=1)).isoformat()
        self.assertEqual(self.book(appointment_date=yesterday).status_code, 400)
        self.assertEqual(self.book(appointment_time="25:99").status_code, 400)
        self.assertEqual(self.book(counselor_id=self.other_student.id).status_code, 400)  # not a counselor
        self.assertEqual(self.book(counselor_id=99999).status_code, 400)

    def test_rejects_unavailable_counselor(self):
        CounselorProfile.objects.create(user=self.counselor, available=False)
        self.assertEqual(self.book().status_code, 400)

    def test_counselor_sees_only_own_appointments_admin_sees_all(self):
        self.book()
        self.book(counselor_id=self.other_counselor.id)
        self.assertEqual(len(client_for(self.counselor).get("/api/appointments/counselor").data), 1)
        self.assertEqual(len(client_for(self.admin).get("/api/appointments/counselor").data), 2)
        self.assertEqual(client_for(self.student).get("/api/appointments/counselor").status_code, 403)

    def test_status_permissions(self):
        appt_id = self.book().data["id"]
        url = f"/api/appointments/{appt_id}/status"

        # assigned counselor can confirm (lower-case accepted)
        res = client_for(self.counselor).patch(url, {"status": "confirmed"}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"], "CONFIRMED")

        # a different counselor / student can't even see it
        self.assertEqual(client_for(self.other_counselor).patch(url, {"status": "COMPLETED"}, format="json").status_code, 404)
        self.assertEqual(client_for(self.other_student).patch(url, {"status": "CANCELLED"}, format="json").status_code, 404)

        # the booking student can cancel but not confirm
        self.assertEqual(client_for(self.student).patch(url, {"status": "COMPLETED"}, format="json").status_code, 403)
        res = client_for(self.student).patch(url, {"status": "CANCELLED"}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"], "CANCELLED")

        self.assertEqual(client_for(self.counselor).patch(url, {"status": "nonsense"}, format="json").status_code, 400)


class RiskQueueTests(CounselingBase):
    def add_assessment(self, student, score, risk):
        return Assessment.objects.create(student=student, answers_json=[0] * 9, score=score, risk_level=risk)

    def test_latest_assessment_per_student_highest_risk_first(self):
        self.add_assessment(self.student, 20, "High")
        self.add_assessment(self.student, 5, "Low")  # newer -> this is the one that counts
        self.add_assessment(self.other_student, 12, "Moderate")
        self.add_assessment(self.counselor, 27, "High")  # staff are never queued

        res = client_for(self.counselor).get("/api/risk-queue")
        self.assertEqual(res.status_code, 200)
        self.assertEqual([r["student_name"] for r in res.data], ["Riya Student", "Sam Student"])
        self.assertEqual([r["risk_level"] for r in res.data], ["Moderate", "Low"])
        self.assertEqual(res.data[0]["max_score"], 27)
        self.assertNotIn("answers_json", res.data[0])  # only the summary, never raw answers

    def test_students_cannot_read_the_queue(self):
        self.assertEqual(client_for(self.student).get("/api/risk-queue").status_code, 403)


class AlertTests(CounselingBase):
    def test_student_raises_alert_and_counselor_resolves_it(self):
        res = client_for(self.student).post("/api/alerts", {}, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["status"], "OPEN")
        self.assertEqual(res.data["severity"], "HIGH")
        alert_id = res.data["id"]

        listed = client_for(self.counselor).get("/api/alerts")
        self.assertEqual([a["id"] for a in listed.data], [alert_id])
        self.assertEqual(listed.data[0]["student_name"], "Sam Student")

        # other students can't see it, and students can't resolve
        self.assertEqual(client_for(self.other_student).get("/api/alerts").data, [])
        self.assertEqual(client_for(self.student).patch(f"/api/alerts/{alert_id}/resolve").status_code, 403)

        res = client_for(self.counselor).patch(f"/api/alerts/{alert_id}/resolve")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"], "RESOLVED")
        self.assertEqual(EmergencyAlert.objects.get().resolved_by_id, self.counselor.id)

    def test_client_cannot_spoof_type_severity_or_status(self):
        res = client_for(self.student).post(
            "/api/alerts", {"alert_type": "X", "severity": "LOW", "status": "RESOLVED", "message": "help"}, format="json"
        )
        self.assertEqual(res.status_code, 201)
        alert = EmergencyAlert.objects.get()
        self.assertEqual((alert.alert_type, alert.severity, alert.status, alert.message), ("EMERGENCY", "HIGH", "OPEN", "help"))

    def test_repeat_press_returns_the_existing_open_alert(self):
        first = client_for(self.student).post("/api/alerts", {}, format="json")
        second = client_for(self.student).post("/api/alerts", {}, format="json")
        self.assertEqual(second.status_code, 200)
        self.assertEqual(first.data["id"], second.data["id"])
        self.assertEqual(EmergencyAlert.objects.count(), 1)

    def test_only_students_can_raise_alerts(self):
        self.assertEqual(client_for(self.counselor).post("/api/alerts", {}, format="json").status_code, 403)

    def test_open_alerts_listed_before_resolved(self):
        old = EmergencyAlert.objects.create(student=self.student, status="RESOLVED")
        new = EmergencyAlert.objects.create(student=self.other_student)
        ids = [a["id"] for a in client_for(self.admin).get("/api/alerts").data]
        self.assertEqual(ids, [new.id, old.id])
