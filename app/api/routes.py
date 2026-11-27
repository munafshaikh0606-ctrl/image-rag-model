# app/api/routes.py
import uuid
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.config import GENERATION_MODEL, STORAGE_DIR
from app.models.schemas import GenerateImageRequest
from app.services.generation import ImageGenerationService
from app.services.prompt_engineer import PromptEngineer

router = APIRouter()

# ── Lazy singletons — NOT instantiated at import time ──────────────────────────
_gen: ImageGenerationService | None = None
_prompt_builder: PromptEngineer | None = None


def get_gen() -> ImageGenerationService:
    global _gen
    if _gen is None:
        _gen = ImageGenerationService(GENERATION_MODEL)
    return _gen


def get_prompt_builder() -> PromptEngineer:
    global _prompt_builder
    if _prompt_builder is None:
        _prompt_builder = PromptEngineer()
    return _prompt_builder


# ── Request models ─────────────────────────────────────────────────────────────

class GenerateRequest(GenerateImageRequest):
    pass


class ChatRequest(BaseModel):
    message: str
    style: str = "detailed"
    top_k: int = 5  # was missing — caused AttributeError


# ── Helpers ────────────────────────────────────────────────────────────────────

def _load_data_examples(limit: int = 5) -> list:
    data_folder = Path(STORAGE_DIR) / "uploaded"
    return get_prompt_builder().load_data_examples(str(data_folder), limit)


def _save_image(image, filename: str) -> Path:
    output_dir = Path(STORAGE_DIR) / "generated"
    output_dir.mkdir(parents=True, exist_ok=True)
    path = output_dir / filename
    image.save(path)
    return path


# ── Routes ─────────────────────────────────────────────────────────────────────

@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/generate-image")
def generate_image(req: GenerateRequest):
    try:
        similar_items = _load_data_examples(req.top_k)
        prompt = get_prompt_builder().build_prompt(req.prompt, similar_items, req.style)
        image = get_gen().generate(prompt)
        path = _save_image(image, "output.png")
        # Return a URL-safe relative path under /storage
        rel = f"generated/output.png"
        return {"message": "image generated", "path": str(path), "image_url": f"/storage/{rel}"}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.post("/chat-image")
def chat_image(req: ChatRequest):
    try:
        similar_items = _load_data_examples(req.top_k)
        prompt = get_prompt_builder().build_prompt(req.message, similar_items, req.style)
        image = get_gen().generate(prompt)
        filename = f"chat_{uuid.uuid4().hex}.png"
        path = _save_image(image, filename)
        rel = f"generated/{filename}"
        return {
            "reply": f"Generated image based on: {req.message}",
            "image_path": str(path),
            "image_url": f"/storage/{rel}",   # browser-accessible URL
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


# ── Upload stub (keeps frontend upload working) ───────────────────────────────

from fastapi import UploadFile, File

@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        upload_dir = Path(STORAGE_DIR) / "uploaded"
        upload_dir.mkdir(parents=True, exist_ok=True)
        dest = upload_dir / f"{uuid.uuid4().hex}_{file.filename}"
        content = await file.read()
        dest.write_bytes(content)
        return {
            "id": dest.stem,
            "name": file.filename,
            "size": len(content),
            "status": "ready",
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/documents")
def list_documents():
    upload_dir = Path(STORAGE_DIR) / "uploaded"
    upload_dir.mkdir(parents=True, exist_ok=True)
    docs = []
    for f in sorted(upload_dir.iterdir()):
        if f.is_file():
            stat = f.stat()
            # strip the uuid prefix we added during upload
            parts = f.name.split("_", 1)
            display = parts[1] if len(parts) == 2 else f.name
            docs.append({
                "id": f.stem,
                "name": display,
                "size": stat.st_size,
                "uploadedAt": __import__("datetime").datetime.fromtimestamp(
                    stat.st_mtime
                ).isoformat(),
                "status": "ready",
                "chunks": max(1, stat.st_size // 512),
            })
    return {"documents": docs}


@router.delete("/documents/{doc_id}")
def delete_document(doc_id: str):
    upload_dir = Path(STORAGE_DIR) / "uploaded"
    for f in upload_dir.iterdir():
        if f.stem == doc_id:
            f.unlink()
            return {"deleted": doc_id}
    raise HTTPException(status_code=404, detail="Document not found")


@router.get("/images/history")
def image_history():
    gen_dir = Path(STORAGE_DIR) / "generated"
    gen_dir.mkdir(parents=True, exist_ok=True)
    images = []
    for f in sorted(gen_dir.iterdir(), reverse=True):
        if f.is_file() and f.suffix.lower() in {".png", ".jpg", ".jpeg"}:
            stat = f.stat()
            images.append({
                "id": f.stem,
                "image_url": f"/storage/generated/{f.name}",
                "timestamp": __import__("datetime").datetime.fromtimestamp(
                    stat.st_mtime
                ).isoformat(),
            })
    return {"images": images}


@router.delete("/images/{image_id}")
def delete_image(image_id: str):
    gen_dir = Path(STORAGE_DIR) / "generated"
    for f in gen_dir.iterdir():
        if f.stem == image_id:
            f.unlink()
            return {"deleted": image_id}
    raise HTTPException(status_code=404, detail="Image not found")
