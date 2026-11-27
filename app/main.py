import os
os.environ.setdefault("KMP_DUPLICATE_LIB_OK", "TRUE")
# Suppress CLIPImageProcessor / SiglipImageProcessor torchvision warnings
os.environ.setdefault("TRANSFORMERS_VERBOSITY", "error")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from app.api.routes import router

app = FastAPI(title="Image RAG Generator", version="1.0.0")

# ── CORS — allow React dev server ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── API routes ────────────────────────────────────────────────────────────────
app.include_router(router, prefix="/api")

# ── Serve generated images as static files ────────────────────────────────────
# Frontend accesses them at  GET /storage/generated/<filename>
_storage_root = Path("./storage/images")
_generated_dir = _storage_root / "generated"
_generated_dir.mkdir(parents=True, exist_ok=True)

# Mount the whole images root so /storage/generated/* and /storage/uploaded/* work
app.mount("/storage", StaticFiles(directory=str(_storage_root)), name="storage")


@app.get("/")
def root():
    return {
        "message": "Image RAG API is running",
        "docs": "/docs",
        "health": "/api/health",
    }
