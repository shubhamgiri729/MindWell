from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from counseling.permissions import IsStudentRole

from .models import ChatMessage
from .responder import respond

DISCLAIMER = "AI output is a support indicator, not a medical diagnosis."


class ChatInputSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=2000, trim_whitespace=True)


def payload(m):
    return {"id": m.id, "message": m.message, "response": m.response, "concern_level": m.concern_level, "created_at": m.created_at}


class ChatView(APIView):
    """POST /api/chat  { "message": "..." } -> { response, concern_level, ... }"""
    permission_classes = [IsStudentRole]

    def post(self, request):
        s = ChatInputSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        level, reply = respond(s.validated_data["message"])
        m = ChatMessage.objects.create(
            student=request.user, message=s.validated_data["message"], response=reply, concern_level=level
        )
        return Response({**payload(m), "message_id": m.id, "disclaimer": DISCLAIMER}, status=status.HTTP_201_CREATED)


class ChatHistoryView(APIView):
    """GET /api/chat/history — the logged-in student's own conversation."""
    permission_classes = [IsStudentRole]

    def get(self, request):
        return Response([payload(m) for m in ChatMessage.objects.filter(student=request.user)])
