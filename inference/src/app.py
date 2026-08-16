from __future__ import annotations

import io

from contextlib import asynccontextmanager

from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from classify import classify_from_filename

ALLOWED = {"image/jpeg", "image/png", "image/webp"}
MAX_BYTES = 8 * 1024 * 1024
_model_warm = False


@asynccontextmanager
async def lifespan(_app: FastAPI):
    global _model_warm
    _model_warm = True
    yield


app = FastAPI(title="CTW inference", lifespan=lifespan)


@app.post("/classify")
async def classify(photo: UploadFile = File(...)) -> dict:
    if photo.content_type and photo.content_type not in ALLOWED and photo.content_type != "application/octet-stream":
        raise HTTPException(status_code=400, detail="imagen_no_conforme")
    data = await photo.read()
    if not data or len(data) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="imagen_no_conforme")
    try:
        Image.open(io.BytesIO(data)).verify()
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(status_code=400, detail="imagen_no_conforme") from exc
    return classify_from_filename(photo.filename)
