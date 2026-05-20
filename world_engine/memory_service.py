import chromadb
from chromadb.utils import embedding_functions
from chromadb.api.models.Collection import Collection
import os
from django.conf import settings
import uuid # Para gerar IDs únicos para as memórias

class MemoryService:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(MemoryService, cls).__new__(cls)
            cls._instance.initialize()
        return cls._instance

    def initialize(self):
        print("Memory Service Initialized (ChromaDB MODE)")
        # Configura o cliente ChromaDB para persistir os dados em um diretório
        # Certifique-se de que o diretório 'chroma_db' exista ou será criado
        self.client = chromadb.PersistentClient(path=os.path.join(settings.BASE_DIR, "chroma_db"))
        
        # Define a função de embedding. Usaremos um modelo SentenceTransformer.
        # Isso requer a instalação de 'sentence-transformers' (pip install sentence-transformers)
        self.embedding_function = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
        
        # Dicionário para armazenar as coleções de cada campanha
        self.collections: dict[str, Collection] = {}

    def _get_or_create_collection(self, campaign_id: str) -> Collection:
        """Obtém ou cria uma coleção ChromaDB para uma campanha específica."""
        if campaign_id not in self.collections:
            # O nome da coleção deve ser único e válido para o ChromaDB
            collection_name = f"campaign_{campaign_id}"
            self.collections[campaign_id] = self.client.get_or_create_collection(
                name=collection_name,
                embedding_function=self.embedding_function # type: ignore
            )
            print(f"ChromaDB Collection '{collection_name}' loaded/created for campaign {campaign_id}")
        return self.collections[campaign_id]

    def store_memory(self, campaign_id: str, text: str, metadata: dict = None):
        if not text.strip():
            print("Attempted to store empty memory, skipping.")
            return

        collection = self._get_or_create_collection(campaign_id)
        
        # Gera um ID único para cada memória
        memory_id = str(uuid.uuid4())
        
        # Adiciona a memória à coleção
        collection.add(
            documents=[text],
            metadatas=[metadata if metadata else {}],
            ids=[memory_id]
        )
        print(f"[ChromaDB] Stored memory for campaign {campaign_id}: {text[:50]}...")

    def retrieve_context(self, campaign_id: str, query: str, n_results: int = 3) -> list[str]:
        if not query.strip():
            print("Attempted to retrieve with empty query, returning empty list.")
            return []

        collection = self._get_or_create_collection(campaign_id)
        
        # Busca as memórias mais relevantes
        results = collection.query(
            query_texts=[query],
            n_results=n_results
        )
        
        relevant_memories = []
        if results and results["documents"]:
            for doc_list in results["documents"]:
                relevant_memories.extend(doc_list)
        
        print(f"[ChromaDB] Retrieved {len(relevant_memories)} memories for campaign {campaign_id} with query: {query[:20]}...")
        return relevant_memories