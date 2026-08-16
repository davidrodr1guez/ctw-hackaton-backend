from pathlib import Path
import io
import sys

import pytest
from fastapi.testclient import TestClient
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from app import app  # noqa: E402
from classify import outcome_from_scores  # noqa: E402


client = TestClient(app)


def png_bytes() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (1, 1), color=(12, 80, 40)).save(buf, format="PNG")
    return buf.getvalue()


def test_classify_uses_vision_not_filename(monkeypatch):
    monkeypatch.setattr(
        "app.classify_image",
        lambda _image: outcome_from_scores("lentejas", 0.91),
    )
    files = {"photo": ("cualquier-nombre.png", png_bytes(), "image/png")}
    res = client.post("/classify", files=files)
    assert res.status_code == 200
    body = res.json()
    assert body["proposedType"] == "lentejas"
    assert body["proposedKit"] == "alimentacion"
    assert body["outcome"] == "suggestion"


def test_invalid_from_model(monkeypatch):
    monkeypatch.setattr("app.classify_image", lambda _image: outcome_from_scores("invalido", 0.9))
    files = {"photo": ("lentejas.png", png_bytes(), "image/png")}
    res = client.post("/classify", files=files)
    assert res.json()["outcome"] == "invalid"


def test_bad_bytes():
    files = {"photo": ("x.png", b"not-an-image", "image/png")}
    res = client.post("/classify", files=files)
    assert res.status_code == 400


def test_outcome_mapping():
    assert outcome_from_scores("lentejas", 0.91)["outcome"] == "suggestion"
    assert outcome_from_scores("jabon", 0.9)["proposedKit"] == "aseo"
