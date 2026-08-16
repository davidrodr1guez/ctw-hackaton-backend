from __future__ import annotations

from catalog import BY_CODE, CATALOG, MODEL_ID, MODEL_VERSION, THRESHOLD
from PIL import Image

INVALID_PROMPTS = [
    "a chair",
    "a person",
    "a smartphone",
    "a car",
    "an animal",
    "a random object that is not food or a hygiene product",
]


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


_clip = None


def _load_clip():
    global _clip
    if _clip is not None:
        return _clip
    from transformers import CLIPModel, CLIPProcessor

    model_id = "openai/clip-vit-base-patch32"
    processor = CLIPProcessor.from_pretrained(model_id)
    model = CLIPModel.from_pretrained(model_id)
    model.eval()
    _clip = (processor, model)
    return _clip


def classify_image(image: Image.Image) -> dict:
    processor, model = _load_clip()
    prompts: list[str] = []
    prompt_to_code: dict[str, str] = {}
    for row in CATALOG:
        for prompt in row["prompts"]:
            prompts.append(prompt)
            prompt_to_code[prompt] = row["code"]
    prompts.extend(INVALID_PROMPTS)

    import torch

    inputs = processor(text=prompts, images=image.convert("RGB"), return_tensors="pt", padding=True)
    with torch.no_grad():
        out = model(**inputs)
        probs = out.logits_per_image.softmax(dim=1)[0]

    type_score: dict[str, float] = {}
    invalid_score = 0.0
    for prompt, score in zip(prompts, probs.tolist(), strict=True):
        value = float(score)
        if prompt in INVALID_PROMPTS:
            invalid_score = max(invalid_score, value)
            continue
        code = prompt_to_code[prompt]
        type_score[code] = max(type_score.get(code, 0.0), value)

    best_code = max(type_score, key=type_score.get) if type_score else None
    best_score = type_score.get(best_code, 0.0) if best_code else 0.0
    confidence = best_score / (best_score + invalid_score) if (best_score + invalid_score) else 0.0
    wins = bool(best_code and best_score > invalid_score)
    if not wins or not best_code:
        return outcome_from_scores("invalido" if confidence >= 0.12 else None, confidence)
    return outcome_from_scores(best_code, confidence)
