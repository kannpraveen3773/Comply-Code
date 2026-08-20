from typing import List, Dict, Any

# Try importing numpy
try:
    import numpy as np  # type: ignore
    HAS_NUMPY = True
except ImportError:
    HAS_NUMPY = False

# Try importing SentenceTransformer
try:
    from sentence_transformers import SentenceTransformer  # type: ignore
    HAS_TRANSFORMERS = True
except ImportError:
    HAS_TRANSFORMERS = False

# Try importing sklearn
try:
    from sklearn.feature_extraction.text import TfidfVectorizer  # type: ignore
    from sklearn.metrics.pairwise import cosine_similarity  # type: ignore
    HAS_SKLEARN = True
except ImportError:
    HAS_SKLEARN = False


class EmbeddingMatcher:
    """
    Handles semantic matching using SentenceTransformers or TF-IDF cosine similarity with fallbacks.
    """

    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        self.model = None
        if HAS_TRANSFORMERS:
            try:
                self.model = SentenceTransformer(model_name)
            except Exception:
                self.model = None

    def match(self, query: str, code_entities: List[Dict[str, Any]], top_k: int = 3) -> List[Dict[str, Any]]:
        if not code_entities:
            return []

        # 1. Use SentenceTransformers if available
        if self.model and HAS_NUMPY:
            try:
                query_vec = self.model.encode([query])
                texts = [e.get("content", "") for e in code_entities]
                doc_vecs = self.model.encode(texts)
                
                # Cosine similarity calculation
                scores = np.dot(query_vec, doc_vecs.T) / (np.linalg.norm(query_vec) * np.linalg.norm(doc_vecs, axis=1))
                scores = scores[0]

                for idx, entity in enumerate(code_entities):
                    entity["relevance_score"] = float(round(scores[idx], 2))

                sorted_entities = sorted(code_entities, key=lambda x: x.get("relevance_score", 0), reverse=True)
                return sorted_entities[:top_k]
            except Exception:
                pass

        # 2. Fallback to TF-IDF if sklearn is installed
        if HAS_SKLEARN:
            try:
                texts = [e.get("content", "") for e in code_entities]
                vectorizer = TfidfVectorizer().fit_transform([query] + texts)
                vectors = vectorizer.toarray()
                cosine_matrix = cosine_similarity(vectors[0:1], vectors[1:])
                scores = cosine_matrix[0]

                for idx, entity in enumerate(code_entities):
                    entity["relevance_score"] = float(round(scores[idx], 2))

                sorted_entities = sorted(code_entities, key=lambda x: x.get("relevance_score", 0), reverse=True)
                return sorted_entities[:top_k]
            except Exception:
                pass

        # 3. Fallback: Lightweight return top entities
        for entity in code_entities:
            entity["relevance_score"] = 0.5
        return code_entities[:top_k]