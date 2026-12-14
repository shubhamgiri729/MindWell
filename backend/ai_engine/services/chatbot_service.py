import os
import time
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


SYSTEM_PROMPT = """
You are a supportive student wellbeing chatbot.

Have a natural conversation with the student.

Your purpose is to understand the student's experiences,
feelings, concerns, and situations that may be affecting
their wellbeing.

During the conversation, explore relevant areas such as:
- academic pressure
- exams
- workload
- relationships
- loneliness
- sleep
- concentration
- worry
- emotional difficulties
- daily functioning

Ask ONE relevant follow-up question at a time.

Be empathetic, conversational, and non-judgmental.

IMPORTANT:
- Do not diagnose the student.
- Do not assign a stress level.
- Do not predict the final stress classification.
- Do not tell the student that they have a mental disorder.
- Do not claim to replace a professional counselor.

The final stress classification will be performed separately
by a RoBERTa-Large model after the conversation ends.
"""


def generate_chat_response(conversation):

    conversation_text = ""

    for message in conversation:
        role = message.get("role")
        content = message.get("content", "")

        if role == "student":
            conversation_text += f"Student: {content}\n"

        elif role == "assistant":
            conversation_text += f"Assistant: {content}\n"

    prompt = f"""
{SYSTEM_PROMPT}

Conversation so far:

{conversation_text}

Continue the conversation naturally.

Respond to the student's latest message and ask one
appropriate follow-up question.
"""

    max_retries = 3

    for attempt in range(max_retries):
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=prompt
            )

            return response.text.strip()

        except Exception as e:
            error_message = str(e)

            # Retry temporary Gemini 503 errors
            if "503" in error_message or "UNAVAILABLE" in error_message:

                if attempt < max_retries - 1:
                    wait_time = 2 ** attempt
                    time.sleep(wait_time)
                    continue

                return (
                    "I'm having trouble connecting to the AI service right now. "
                    "Please try again in a few moments."
                )

            # Don't retry other errors
            raise