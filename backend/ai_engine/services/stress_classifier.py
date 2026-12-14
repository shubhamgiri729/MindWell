import os

from django.conf import settings
from transformers import pipeline


MODEL_PATH = os.path.join(
    settings.BASE_DIR,
    "ml_models",
    "student_stress_model"
)


stress_analyzer = pipeline(
    "text-classification",
    model=MODEL_PATH,
    tokenizer=MODEL_PATH,
    device=-1
)


def analyze_stress(text):
    """
    Analyze student text using the fine tuned
    RoBERTa stress classification model.
    """

    if not text or not text.strip():
        raise ValueError("Text cannot be empty.")

    result = stress_analyzer(
        text.strip(),
        truncation=True
    )[0]

    return {
        "label": result["label"],
        "confidence": float(result["score"])
    }