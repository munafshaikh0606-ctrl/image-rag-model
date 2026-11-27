import torch
from diffusers import StableDiffusionPipeline

MODEL_NAME = "runwayml/stable-diffusion-v1-5"
LORA_DIR = "./lora-output"

pipe = StableDiffusionPipeline.from_pretrained(
    MODEL_NAME,
    torch_dtype=torch.float16
)

pipe = pipe.to("cuda" if torch.cuda.is_available() else "cpu")

prompt = "a futuristic cyberpunk city, neon lights, ultra detailed"
image = pipe(prompt, num_inference_steps=30).images[0]
image.save("generated.png")

print("Saved generated.png")