import chromadb

class VectorStore:
    def __init__(self, persist_dir: str):
        self.client = chromadb.PersistentClient(path=persist_dir)
        self.collection = self.client.get_or_create_collection(name="image_rag")

    def add(self, image_id: str, embedding: list, metadata: dict, document: str):
        self.collection.add(
            ids=[image_id],
            embeddings=[embedding],
            metadatas=[metadata],
            documents=[document],
        )

    def search(self, embedding: list, top_k: int = 5):
        return self.collection.query(
            query_embeddings=[embedding],
            n_results=top_k,
            include=["metadatas", "documents", "distances"],
        )