import json
import re
from typing import Dict, Any
from ..utils.logger import get_logger

logger = get_logger("response_parser")

class LLMResponseParser:
    @staticmethod
    def parse_compliance_response(raw_response: str) -> Dict[str, Any]:
        """
        Cleans and parses the JSON response from the LLM.
        """
        # Fallback response
        fallback = {
            "status": "Non-Compliant",
            "confidence_score": 0.0,
            "rationale": "Failed to parse compliance response from the model.",
            "evidence_suggestions": []
        }

        try:
            # Strip markdown block if present
            clean_res = raw_response.strip()
            if clean_res.startswith("```"):
                clean_res = re.sub(r'^```(?:json)?\n', '', clean_res)
                clean_res = re.sub(r'\n```$', '', clean_res)
            
            # Parse JSON
            parsed = json.loads(clean_res)
            
            # Validate fields
            status = parsed.get("status", "Non-Compliant")
            if status not in ["Compliant", "Non-Compliant", "Partially-Compliant", "Not-Applicable"]:
                parsed["status"] = "Non-Compliant"
                
            parsed["confidence_score"] = float(parsed.get("confidence_score", 0.0))
            parsed["rationale"] = parsed.get("rationale", "No rationale provided.")
            parsed["evidence_suggestions"] = parsed.get("evidence_suggestions", [])
            
            return parsed
        except Exception as e:
            logger.error(f"Error parsing LLM response: {e}. Raw response: {raw_response}")
            return fallback
