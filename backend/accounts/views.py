from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import LoginSerializer, SignupSerializer, user_payload


class SignupView(APIView):
    """POST /api/auth/signup — { "name", "email", "password", "role" }
    `role` is optional and defaults to "Student". Only the student flows
    in this project are actually wired to real dashboards — Counselor/Admin
    are accepted here so the same signup form the demo used still works,
    but there's nothing behind those roles yet.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {"token": token.key, "user": user_payload(user)},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """POST /api/auth/login — { "email", "password" }"""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "user": user_payload(user)})


class LogoutView(APIView):
    """POST /api/auth/logout — deletes the current token, forcing re-login."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(APIView):
    """GET /api/auth/me — used on app load to restore a session from a
    saved token, and to confirm a token is still valid.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(user_payload(request.user))
