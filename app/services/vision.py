from transformers import pipeline

class VisionService:
    def __init__(self, model_name: str):
        self.pipe = pipeline("image-to-text", model=model_name)

    def describe(self, image_path: str) -> str:
        result = self.pipe(image_path)
        if isinstance(result, list) and result:
            return result[0].get("generated_text", "")
        return ""