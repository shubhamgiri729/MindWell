from .stress_classifier import analyze_stress


def generate_chatbot_response(message):
    """
    Generate a MindWell student wellness response.

    The student's message is first analyzed by the
    fine tuned RoBERTa stress classifier.
    """

    if not message or not message.strip():
        raise ValueError("Message cannot be empty.")

    # Analyze stress using your trained model
    stress_result = analyze_stress(message)

    stress_level = stress_result["label"]
    confidence = stress_result["confidence"]

    # Temporary response.
    # This will later be replaced with the chatbot API call.
    response = (
        "I understand that you may be dealing with some pressure. "
        "Let's take things one step at a time. "
        "Can you tell me what is worrying you the most right now?"
    )

    return {
        "reply": response,
        "stress_level": stress_level,
        "confidence": confidence
    }