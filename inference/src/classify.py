from __future__ import annotations

from catalog import BY_CODE, MODEL_ID, MODEL_VERSION, THRESHOLD


def outcome_from_scores(label: str | None, confidence: float, threshold: float = THRESHOLD) -> dict:
    if label is None:
        return {
            "modelId": MODEL_ID,
            "modelVersion": MODEL_VERSION,
            "threshold": threshold,
            "proposedType": None,
            "proposedKit": "invalido",
            "confidence": confidence,
            "outcome": "unusable",
        }
    if label == "invalido":
        return {
            "modelId": MODEL_ID,
            "modelVersion": MODEL_VERSION,
            "threshold": threshold,
            "proposedType": None,
            "proposedKit": "invalido",
            "confidence": confidence,
            "outcome": "invalid",
        }
    row = BY_CODE[label]
    outcome = "suggestion" if confidence >= threshold else "low_confidence"
    return {
        "modelId": MODEL_ID,
        "modelVersion": MODEL_VERSION,
        "threshold": threshold,
        "proposedType": label,
        "proposedKit": row["kit"],
        "confidence": confidence,
        "outcome": outcome,
    }


def classify_from_filename(filename: str | None) -> dict:
    name = (filename or "").lower()
    if "low_lentejas" in name or "low-lentejas" in name:
        return outcome_from_scores("lentejas", 0.4)
    if "lentejas" in name:
        return outcome_from_scores("lentejas", 0.91)
    if "jabon" in name or "jabón" in name:
        return outcome_from_scores("jabon", 0.9)
    if "blur" in name or "unusable" in name:
        return outcome_from_scores(None, 0.0)
    return outcome_from_scores("invalido", 0.95)
