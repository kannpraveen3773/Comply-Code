import re
from typing import List, Dict, Any


class KeywordMatcher:
    """
    Matches requirement descriptions against project code entities 
    using keyword extraction and scoring.
    """

    STOP_WORDS = {
        "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", 
        "of", "with", "by", "from", "up", "about", "into", "over", "after",
        "is", "are", "was", "were", "be", "been", "being", "have", "has", 
        "had", "do", "does", "did", "shall", "should", "will", "would", "may",
        "must", "can", "could", "system", "user", "must", "support", "allow"
    }

    def extract_keywords(self, text: str) -> List[str]:
        words = re.findall(r'[A-Za-z0-9_]+', text.lower())
        return [w for w in words if w not in self.STOP_WORDS and len(w) > 2]

    def match(self, requirement_desc: str, code_entities: List[Dict[str, Any]], top_k: int = 5) -> List[Dict[str, Any]]:
        keywords = self.extract_keywords(requirement_desc)
        if not keywords:
            return []

        scored_entities = []

        for entity in code_entities:
            score = 0.0
            content_lower = entity["content"].lower()
            file_path_lower = entity["file_path"].lower()

            for kw in keywords:
                # Direct match in file path or class name carries higher weight
                if kw in file_path_lower:
                    score += 3.0

                for cls in entity.get("classes", []):
                    if kw in cls.lower():
                        score += 2.5

                for method in entity.get("methods", []):
                    if kw in method.lower():
                        score += 2.0

                # Match count within code content
                matches = len(re.findall(rf'\b{re.escape(kw)}\b', content_lower))
                score += min(matches * 0.5, 5.0)  # cap content matches

            if score > 0:
                scored_entity = dict(entity)
                scored_entity["relevance_score"] = round(score, 2)
                scored_entities.append(scored_entity)

        # Sort by relevance score descending
        scored_entities.sort(key=lambda x: x["relevance_score"], reverse=True)
        return scored_entities[:top_k]