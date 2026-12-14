from rest_framework import serializers


class StressAnalysisSerializer(serializers.Serializer):

    text = serializers.CharField(
        required=True,
        allow_blank=False,
        trim_whitespace=True
    )


class ChatSerializer(serializers.Serializer):

    conversation = serializers.ListField(
        required=True,
        allow_empty=False
    )


class ConversationAnalysisSerializer(serializers.Serializer):

    conversation = serializers.ListField(
        required=True,
        allow_empty=False
    )