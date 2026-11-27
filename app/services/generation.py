"""
Image generation service.
All heavy imports (torch, diffusers) are deferred until the first generate()
call so that uvicorn starts instantly without loading multi-GB models.
"""
import os

os.environ.setdefault("KMP_DUPLICATE_LIB_OK", "TRUE")


class ImageGenerationService:
    """Fully lazy — model loads only on the first generate() call."""

    def __init__(self, model_name: str):
        self.model_name = model_name
        self._pipe = None
        self._device = None

    # ── private helpers ────────────────────────────────────────────────────────

    def _get_device(self) -> str:
        if self._device is None:
            import torch  # deferred
            self._device = "cuda" if torch.cuda.is_available() else "cpu"
        return self._device

    def _load(self):
        if self._pipe is not None:
            return

        import torch  # deferred
        from diffusers import StableDiffusionPipeline, FluxPipeline  # deferred
        from app.config import HF_API_TOKEN  # already imported by caller, but safe

        device = self._get_device()
        dtype = torch.float16 if device == "cuda" else torch.float32
        token = HF_API_TOKEN or None

        try:
            self._pipe = FluxPipeline.from_pretrained(
                self.model_name, torch_dtype=dtype, token=token
            )
        except Exception:
            self._pipe = StableDiffusionPipeline.from_pretrained(
                self.model_name, torch_dtype=dtype, token=token
            )

        self._pipe.enable_attention_slicing()
        self._pipe = self._pipe.to(device)

    # ── public API ─────────────────────────────────────────────────────────────

    def generate(self, prompt: str, steps: int = 20):
        import torch  # deferred

        self._load()
        device = self._get_device()

        if device == "cuda":
            ctx = torch.amp.autocast(device)
        else:
            ctx = torch.no_grad()

        with ctx:
            result = self._pipe(prompt, num_inference_steps=steps)

        return result.images[0]
