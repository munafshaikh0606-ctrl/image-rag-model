from pydantic import BaseModel

class ImageHistory(BaseModel):
    id: str
    prompt: str
    style: str | None = None
    image_path: str | None = None
    created_at: str | None = None

class GenerateImageRequest(BaseModel):
    prompt: str
    style: str = "detailed"
    top_k: int = 5