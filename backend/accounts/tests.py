from rest_framework.test import APIClient, APITestCase


class AuthTests(APITestCase):
    def setUp(self):
        self.client = APIClient()

    def test_signup_creates_user_and_returns_token(self):
        res = self.client.post("/api/auth/signup", {
            "name": "Jamie Rivera",
            "email": "jamie@college.edu",
            "password": "correct-horse",
            "role": "Student",
        }, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertIn("token", res.data)
        self.assertEqual(res.data["user"]["role"], "Student")
        self.assertEqual(res.data["user"]["name"], "Jamie Rivera")

    def test_signup_rejects_duplicate_email(self):
        payload = {"name": "A", "email": "dupe@college.edu", "password": "correct-horse"}
        self.client.post("/api/auth/signup", payload, format="json")
        res = self.client.post("/api/auth/signup", payload, format="json")
        self.assertEqual(res.status_code, 400)

    def test_login_with_correct_credentials(self):
        self.client.post("/api/auth/signup", {
            "name": "Jamie Rivera", "email": "jamie2@college.edu", "password": "correct-horse",
        }, format="json")
        res = self.client.post("/api/auth/login", {
            "email": "jamie2@college.edu", "password": "correct-horse",
        }, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertIn("token", res.data)

    def test_login_with_wrong_password_fails(self):
        self.client.post("/api/auth/signup", {
            "name": "Jamie Rivera", "email": "jamie3@college.edu", "password": "correct-horse",
        }, format="json")
        res = self.client.post("/api/auth/login", {
            "email": "jamie3@college.edu", "password": "wrong-password",
        }, format="json")
        self.assertEqual(res.status_code, 400)

    def test_me_requires_a_valid_token(self):
        signup = self.client.post("/api/auth/signup", {
            "name": "Jamie Rivera", "email": "jamie4@college.edu", "password": "correct-horse",
        }, format="json")
        token = signup.data["token"]

        # No token -> rejected
        res = self.client.get("/api/auth/me")
        self.assertEqual(res.status_code, 401)

        # Correct token -> works
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        res = self.client.get("/api/auth/me")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["email"], "jamie4@college.edu")

    def test_logout_invalidates_the_token(self):
        signup = self.client.post("/api/auth/signup", {
            "name": "Jamie Rivera", "email": "jamie5@college.edu", "password": "correct-horse",
        }, format="json")
        token = signup.data["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")

        logout_res = self.client.post("/api/auth/logout")
        self.assertEqual(logout_res.status_code, 204)

        me_res = self.client.get("/api/auth/me")
        self.assertEqual(me_res.status_code, 401)
