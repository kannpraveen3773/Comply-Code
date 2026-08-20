from typing import List, Dict, Any
from .keyword_matcher import KeywordMatcher


class EvidenceRetriever:
    """
    Main retrieval component that coordinates keyword and semantic matching
    to extract relevant code evidence for each requirement.
    """

    def __init__(self):
        self.keyword_matcher = KeywordMatcher()

    def retrieve_evidence(self, requirement_desc: str, code_entities: List[Dict[str, Any]], top_k: int = 3) -> List[Dict[str, Any]]:
        matched_entities = self.keyword_matcher.match(requirement_desc, code_entities, top_k=top_k)

        evidence_list = []
        for entity in matched_entities:
            # Extract top snippet (first 30 lines or full content if shorter)
            lines = entity["content"].splitlines()
            snippet = "\n".join(lines[:35])

            evidence_list.append({
                "file_path": entity["file_path"],
                "code_snippet": snippet,
                "line_numbers": f"1-{min(35, len(lines))}",
                "relevance_score": entity["relevance_score"]
            })

        return evidence_list