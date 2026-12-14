from .stress_classifier import analyze_stress


def analyze_conversation(conversation):

    # Only use student's messages for stress classification
    student_messages = []

    for message in conversation:

        if message.get("role") == "student":

            content = message.get("content", "").strip()

            if content:
                student_messages.append(content)

    if not student_messages:
        raise ValueError(
            "No student messages were provided."
        )

    # Combine the complete student conversation
    full_text = "\n".join(student_messages)

    # Use your EXISTING RoBERTa-Large model
    result = analyze_stress(full_text)

    return {
        "stress_level": result["label"],
        "confidence": result["confidence"],
        "student_text": full_text,
    }