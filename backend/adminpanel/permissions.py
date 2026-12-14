from rest_framework.permissions import BasePermission, IsAuthenticated

from counseling.permissions import ADMIN, role_of


class IsAdminRole(BasePermission):
    message = "Admins only."

    def has_permission(self, request, view):
        return IsAuthenticated().has_permission(request, view) and role_of(request.user) == ADMIN
