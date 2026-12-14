from rest_framework.response import Response
from rest_framework.views import APIView

from counseling.permissions import IsStudentRole
from .services import reward_summary


class RewardsView(APIView):
    """GET /api/rewards — the authenticated student's points, streaks and badges."""
    permission_classes = [IsStudentRole]

    def get(self, request):
        return Response(reward_summary(request.user))
