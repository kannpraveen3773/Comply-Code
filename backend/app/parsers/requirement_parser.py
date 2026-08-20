import re
from typing import List, Dict

class RequirementParser:
    """
    Parses unstructured document text into structured requirements.
    Identifies patterns like:
    - REQ-001: Description
    - 1.1 Description
    - Requirement 1: Description
    """

    @staticmethod
    def parse_text(text: str) -> List[Dict[str, str]]:
        requirements = []
        
        # Match lines like "REQ-01:", "REQ-001", "1.1", "Requirement 1:"
        pattern = r'^(REQ[-\s]?\d+|[0-9]+\.[0-9]+(?:\.[0-9]+)?|Requirement\s+\d+)[:\s–\-]+(.*)'
        
        lines = text.splitlines()
        current_req_id = None
        current_desc = []

        for line in lines:
            line_str = line.strip()
            if not line_str:
                continue

            match = re.match(pattern, line_str, re.IGNORECASE)
            if match:
                # Save previous requirement if present
                if current_req_id and current_desc:
                    requirements.append({
                        "requirement_id": current_req_id,
                        "description": " ".join(current_desc).strip()
                    })

                current_req_id = match.group(1).strip().upper()
                current_desc = [match.group(2).strip()]
            elif current_req_id:
                # Append line to existing requirement description
                current_desc.append(line_str)

        # Append last requirement
        if current_req_id and current_desc:
            requirements.append({
                "requirement_id": current_req_id,
                "description": " ".join(current_desc).strip()
            })

        # Fallback: If no structured IDs were found, group by line paragraphs
        if not requirements and text.strip():
            paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
            for idx, para in enumerate(paragraphs, start=1):
                requirements.append({
                    "requirement_id": f"REQ-{idx:03d}",
                    "description": para
                })

        return requirements