"""Placeholder "AI" for the support chatbot (ported from welllmind_dj's mock_ai).

It is a keyword check, NOT a clinical model. Replace `respond()` with the real
model call later — the view only needs (concern_level, reply_text) back.
"""
import re

HIGH_TERMS = ["suicide", "kill myself", "self harm", "self-harm", "hurt myself", "end my life", "want to die"]
MODERATE_TERMS = ["hopeless", "panic", "overwhelmed", "depressed", "anxious", "very stressed", "can't cope", "cant cope"]

REPLIES = {
    "High": "I'm concerned about what you shared. Please use the Emergency support button or call 112 right now, and contact a counselor as soon as you can.",
    "Moderate": "Thank you for sharing this. A counselor can help you work through what you are experiencing — you can book one from the Counseling tab.",
    "Low": "Thank you for sharing. You can keep journaling, or book a counselor if you would like support.",
}


def _has(text, terms):
    return any(re.search(r"\b" + re.escape(t) + r"\b", text) for t in terms)


def respond(message):
    text = message.lower()
    if _has(text, HIGH_TERMS):
        level = "High"
    elif _has(text, MODERATE_TERMS):
        level = "Moderate"
    else:
        level = "Low"
    return level, REPLIES[level]
