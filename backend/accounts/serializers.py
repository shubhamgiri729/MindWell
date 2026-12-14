from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import serializers

from .models import Profile


class SignupSerializer(serializers.Serializer):
    SIGNUP_ALLOWED_ROLES = [Profile.STUDENT, Profile.COUNSELOR]

    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    role = serializers.ChoiceField(
        choices=SIGNUP_ALLOWED_ROLES,
        default=Profile.STUDENT,
    )
    def validate_email(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def create(self, validated_data):
        # Email doubles as the username — simplest option for a starter
        # auth setup. Swap this out if the real auth system wants
        # separate usernames.
        user = User.objects.create_user(
            username=validated_data["email"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=validated_data["name"],
        )
        Profile.objects.create(user=user, role=validated_data.get("role", Profile.STUDENT))
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs["email"], password=attrs["password"])
        if not user:
            raise serializers.ValidationError("Incorrect email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account has been deactivated.")
        attrs["user"] = user
        return attrs


def user_payload(user):
    """Shape the response the frontend expects for both signup and login."""
    profile = getattr(user, "profile", None)
    return {
        "id": user.id,
        "name": user.first_name or user.username,
        "email": user.email,
        "role": profile.role if profile else Profile.STUDENT,
    }
