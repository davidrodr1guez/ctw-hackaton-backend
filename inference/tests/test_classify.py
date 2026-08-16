from pathlib import Path
import io
import sys

import pytest
from fastapi.testclient import TestClient
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from app import app  # noqa: E402
from classify import classify_from_filename, outcome_from_scores  # noqa: E402


client = TestClient(app)


def png_bytes() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (1, 1), color=(12, 80, 40)).save(buf, format="PNG")
    return buf.getvalue()


def test_lentejas_suggestion():
    files = {"photo": ("lentejas.png", png_bytes(), "image/png")}
    res = client.post("/classify", files=files)
    assert res.status_code == 200
    body = res.json()
    assert body["outcome"] == "suggestion"
    assert body["proposedType"] == "lentejas"
    assert body["proposedKit"] == "alimentacion"


def test_invalid_object():
    files = {"photo": ("silla.png", png_bytes(), "image/png")}
    res = client.post("/classify", files=files)
    assert res.json()["outcome"] == "invalid"


def test_unusable():
    files = {"photo": ("blur.png", png_bytes(), "image/png")}
    res = client.post("/classify", files=files)
    assert res.json()["outcome"] == "unusable"


def test_low_confidence():
    files = {"photo": ("low_lentejas.png", png_bytes(), "image/png")}
    res = client.post("/classify", files=files)
    assert res.json()["outcome"] == "low_confidence"


def test_bad_bytes():
    files = {"photo": ("x.png", b"not-an-image", "image/png")}
    res = client.post("/classify", files=files)
    assert res.status_code == 400


def test_outcome_mapping():
    assert outcome_from_scores("lentejas", 0.91)["outcome"] == "suggestion"
    assert classify_from_filename("jabon.jpg")["proposedKit"] == "aseo"
