from rest_framework import serializers

from .models import Assessment, JournalEntry, MoodEntry
from .scoring import NUM_QUESTIONS, MAX_ANSWER_VALUE


class MoodEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = MoodEntry
        fields = ["id", "mood_value", "date"]
        read_only_fields = ["id", "date"]


class MoodCheckInSerializer(serializers.Serializer):
    """Input serializer for POST /api/mood — separate from the model
    serializer so we can validate the 1-5 scale without touching the model.
    """
    mood_value = serializers.IntegerField(min_value=1, max_value=5)


class JournalEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = JournalEntry
        fields = ["id", "text", "mood_label", "date"]
        read_only_fields = ["id", "date"]

    def validate_text(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Journal entry can't be empty.")
        return value


class AssessmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assessment
        fields = ["id", "answers_json", "score", "risk_level", "date"]
        read_only_fields = fields  # this serializer is only ever used for output


class AssessmentSubmitSerializer(serializers.Serializer):
    """Input serializer for POST /api/assessment. Answers are validated here;
    scoring itself happens server-side in the view (see scoring.py) so a
    student can never hand us a pre-computed score or risk_level.
    """
    answers = serializers.ListField(
        child=serializers.IntegerField(min_value=0, max_value=MAX_ANSWER_VALUE),
        min_length=NUM_QUESTIONS,
        max_length=NUM_QUESTIONS,
    )
