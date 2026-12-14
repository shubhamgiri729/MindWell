from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated

from students.models import StressResult

from .serializers import (
    StressAnalysisSerializer,
    ChatSerializer,
    ConversationAnalysisSerializer,
)

from .services.stress_classifier import analyze_stress
from .services.chatbot_service import generate_chat_response
from .services.conversation_service import analyze_conversation


class StressAnalysisView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):

        serializer = StressAnalysisSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        text = serializer.validated_data["text"]

        try:

            result = analyze_stress(text)

            return Response(
                {
                    "success": True,
                    "text": text,
                    "stress_level": result["label"],
                    "confidence": result["confidence"]
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:

            return Response(
                {
                    "success": False,
                    "error": str(e)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ChatView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):

        serializer = ChatSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        conversation = serializer.validated_data["conversation"]

        try:

            response = generate_chat_response(
                conversation
            )

            return Response(
                {
                    "success": True,
                    "response": response
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:
            import traceback

            print("\n========== CHAT ERROR ==========")
            traceback.print_exc()
            print("========== END CHAT ERROR ==========\n")

            return Response(
                {
                    "success": False,
                    "error": str(e)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
class ConversationAnalysisView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = ConversationAnalysisSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        conversation = serializer.validated_data["conversation"]

        try:

            result = analyze_conversation(
                conversation
            )

            stress_result = StressResult.objects.create(
                student=request.user,
                final_stress_level=result["stress_level"],
                confidence=result["confidence"]
            )

            return Response(
                {
                    "success": True,
                    "stress_level": result["stress_level"],
                    "confidence": result["confidence"],
                    "result_id": stress_result.id,
                    "conversation_completed": True
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:

            return Response(
                {
                    "success": False,
                    "error": str(e)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class CurrentStressView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        try:

            stress_result = (
                StressResult.objects
                .filter(student=request.user)
                .order_by("-date")
                .first()
            )

            if not stress_result:

                return Response(
                    {
                        "success": True,
                        "stress_level": None,
                        "confidence": None,
                        "date": None
                    },
                    status=status.HTTP_200_OK
                )

            return Response(
                {
                    "success": True,
                    "stress_level": stress_result.final_stress_level,
                    "confidence": stress_result.confidence,
                    "date": stress_result.date
                },
                status=status.HTTP_200_OK
            )

        except Exception as e:

            return Response(
                {
                    "success": False,
                    "error": str(e)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )