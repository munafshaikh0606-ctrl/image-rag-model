from pathlib import Path


class PromptEngineer:
    def build_prompt(self, user_prompt: str, similar_items: list, style: str = "detailed") -> str:
        context_parts = []
        for item in similar_items:
            meta = item.get("metadata", {})
            doc = item.get("document", "")
            context_parts.append(
                f"Previous design: {doc}. Style: {meta.get('style', 'unknown')}"
            )
        context = (
            " | ".join(context_parts) if context_parts else "No prior context found."
        )
        return (
            f"{user_prompt}. Style: {style}. "
            f"Use inspiration from: {context}. "
            f"High detail, clean composition, professional lighting."
        )

    def load_data_examples(self, data_folder: str, limit: int = 5) -> list:
        """Read filenames from the uploaded folder and turn them into context items."""
        folder = Path(data_folder)
        examples: list = []
        if not folder.exists():
            return examples
        for file_path in sorted(folder.glob("*")):
            if not file_path.is_file():
                continue
            title = file_path.stem.replace("_", " ").replace("-", " ")
            examples.append(
                {
                    "metadata": {"style": "reference"},
                    "document": f"Example from uploaded data: {title}",
                }
            )
            if len(examples) >= limit:
                break
        return examples
