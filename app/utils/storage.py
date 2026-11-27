from pathlib import Path
import uuid

class StorageService:
    def __init__(self, base_dir: str):
        self.base_dir = Path(base_dir)
        self.uploaded_dir = self.base_dir / "uploaded"
        self.generated_dir = self.base_dir / "generated"
        self.uploaded_dir.mkdir(parents=True, exist_ok=True)
        self.generated_dir.mkdir(parents=True, exist_ok=True)

    def save_uploaded(self, filename: str, data: bytes):
        file_id = str(uuid.uuid4())
        path = self.uploaded_dir / f"{file_id}_{filename}"
        path.write_bytes(data)
        return file_id, str(path)

    def save_generated(self, image_bytes: bytes, ext: str = "png"):
        file_id = str(uuid.uuid4())
        path = self.generated_dir / f"{file_id}.{ext}"
        path.write_bytes(image_bytes)
        return file_id, str(path)