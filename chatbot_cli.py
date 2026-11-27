import os
import time
from pathlib import Path

os.environ["KMP_DUPLICATE_LIB_OK"] = "TRUE"

import torch
from diffusers import StableDiffusionPipeline

from app.services.prompt_engineer import PromptEngineer
from app.config import STORAGE_DIR

MODEL_NAME = "runwayml/stable-diffusion-v1-5"


def get_device() -> str:
    return "cuda" if torch.cuda.is_available() else "cpu"


def load_data_examples(data_folder: Path, limit: int = 5) -> list:
    examples = []
    if not data_folder.exists():
        return examples

    for file_path in sorted(data_folder.glob("*")):
        if not file_path.is_file():
            continue
        title = file_path.stem.replace("_", " ").replace("-", " ")
        examples.append({
            "metadata": {"style": "reference"},
            "document": f"Example image from data folder: {title}",
        })
        if len(examples) >= limit:
            break
    return examples


class TerminalImageChatbot:
    def __init__(self, model_name: str = MODEL_NAME, style: str = "detailed"):
        self.device = get_device()
        self.style = style
        dtype = torch.float16 if self.device == "cuda" else torch.float32

        print(f"Loading model {model_name} on {self.device}...")
        self.pipe = StableDiffusionPipeline.from_pretrained(
            model_name,
            torch_dtype=dtype,
        )
        self.pipe.enable_attention_slicing()
        self.pipe = self.pipe.to(self.device)
        self.prompt_builder = PromptEngineer()
        self.output_dir = Path(STORAGE_DIR) / "generated"
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.data_folder = Path(STORAGE_DIR) / "uploaded"

    def generate_image(self, user_prompt: str) -> Path:
        similar_items = load_data_examples(self.data_folder, limit=5)
        prompt = self.prompt_builder.build_prompt(user_prompt, similar_items, self.style)
        print(f"Using prompt: {prompt}")

        with torch.autocast(self.device) if self.device == "cuda" else torch.no_grad():
            result = self.pipe(prompt, num_inference_steps=30)

        image = result.images[0]
        out_path = self.output_dir / f"chat_{int(time.time())}.png"
        image.save(out_path)
        return out_path

    def run(self):
        print("Terminal Image Chatbot")
        print("Type a prompt and press Enter. Type 'exit' or 'quit' to stop.")

        while True:
            query = input("You: ").strip()
            if not query:
                continue
            if query.lower() in {"exit", "quit"}:
                print("Bye!")
                break

            out_path = self.generate_image(query)
            print(f"Saved generated image to: {out_path}")


if __name__ == "__main__":
    TerminalImageChatbot().run()
