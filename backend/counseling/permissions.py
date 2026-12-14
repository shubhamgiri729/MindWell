from rest_framework.permissions import BasePermission, IsAuthenticated

STUDENT, COUNSELOR, ADMIN = "Student", "Counselor", "Admin"


def role_of(user):
    """accounts.Profile.role for the user. Users with no Profile row (e.g. a
    superuser created with `createsuperuser`, or a bare test user) are
    treated as Admin if they're superusers, otherwise as Students — the same
    default accounts.user_payload() uses.
    """
    if not user or not user.is_authenticated:
        return None
    profile = getattr(user, "profile", None)
    if profile is not None:
        return profile.role
    return ADMIN if user.is_superuser else STUDENT


class IsStudentRole(BasePermission):
    message = "Only students can do this."

    def has_permission(self, request, view):
        return IsAuthenticated().has_permission(request, view) and role_of(request.user) == STUDENT


class IsCounselorOrAdmin(BasePermission):
    message = "Only counselors or admins can do this."

    def has_permission(self, request, view):
        return IsAuthenticated().has_permission(request, view) and role_of(request.user) in (COUNSELOR, ADMIN)
