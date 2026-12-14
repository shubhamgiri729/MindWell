"""Self-assessment scoring.

This is the single source of truth for turning 9 answers (0-3 each) into a
score and a risk level. The React demo has a client-side copy of this same
logic (src/shared/ui.jsx -> scoreToRisk) purely so the UI can show an
optimistic preview — the server's answer here is always the one that gets
saved and the one Member 2's risk model / Member 3's counselor queue should
trust.
"""

NUM_QUESTIONS = 9
MAX_ANSWER_VALUE = 3  # each answer is 0-3
MAX_SCORE = NUM_QUESTIONS * MAX_ANSWER_VALUE  # 27

LOW, MODERATE, HIGH = "Low", "Moderate", "High"


def score_answers(answers):
    """answers: list[int] of length NUM_QUESTIONS, each 0-MAX_ANSWER_VALUE.
    Returns the integer score (sum of answers).
    """
    return sum(answers)


def score_to_risk(score, max_score=MAX_SCORE):
    pct = score / max_score
    if pct >= 0.6:
        return HIGH
    if pct >= 0.3:
        return MODERATE
    return LOW
