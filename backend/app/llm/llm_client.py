import os
import json
from typing import Dict, Any, List


class LLMClient:
    """
    LLM API client for evaluating software code against requirements.
    Supports Google Gemini API with fallback structure for test environments.
    """

    def __init__(self, api_key: str = None):
        self.api_key = api_key or os.getenv("GEMINI_API_KEY") or os.getenv("LLM_API_KEY")

    def evaluate_compliance(self, requirement: Dict[str, str], evidence: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Sends the requirement and matched code evidence to the LLM for evaluation.
        """
        prompt = self._build_prompt(requirement, evidence)

        if self.api_key:
            try:
                from google import genai  # type: ignore
                client = genai.Client(api_key=self.api_key)
                response = client.models.generate_content(  # type: ignore
                    model='gemini-2.5-flash',
                    contents=prompt,
                )
                return self._parse_response(response.text)
            except Exception as e:
                print(f"LLM API Call Error: {e}")

        # Fallback evaluation logic if API key is missing or call fails
        return self._heuristic_fallback(requirement, evidence)

    def _build_prompt(self, requirement: Dict[str, str], evidence: List[Dict[str, Any]]) -> str:
        evidence_text = ""
        for i, ev in enumerate(evidence, start=1):
            evidence_text += f"\n--- Evidence #{i} ({ev['file_path']}) ---\n{ev['code_snippet']}\n"

        if not evidence_text:
            evidence_text = "No relevant source code snippets found."

        return f"""
You are an expert Software Compliance Auditor.
Analyze if the provided code evidence satisfies the given software requirement.

REQUIREMENT ID: {requirement.get('requirement_id')}
REQUIREMENT DESCRIPTION:
{requirement.get('description')}

EVIDENCE FROM CODEBASE:
{evidence_text}

Respond STRICTLY in valid JSON format with the following keys:
- "status": One of ["FULL", "PARTIAL", "NOT COMPLIANT", "CANNOT VERIFY"]
- "score": Float between 0.0 and 1.0 (1.0 = FULL, 0.5 = PARTIAL, 0.0 = NOT COMPLIANT)
- "reasoning": Clear explanation of why the status was awarded based strictly on the evidence.

JSON Output:
"""

    def _parse_response(self, text: str) -> Dict[str, Any]:
        try:
            cleaned = text.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            
            return json.loads(cleaned.strip())
        except Exception:
            return {
                "status": "CANNOT VERIFY",
                "score": 0.5,
                "reasoning": f"Failed to parse LLM JSON response. Raw output: {text[:200]}"
            }

    def _heuristic_fallback(self, requirement: Dict[str, str], evidence: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not evidence:
            return {
                "status": "NOT COMPLIANT",
                "score": 0.0,
                "reasoning": "No relevant source code entities or matching evidence were found in the project folder."
            }
        
        top_score = max(ev.get("relevance_score", 0) for ev in evidence)
        if top_score > 3.0:
            return {
                "status": "FULL",
                "score": 1.0,
                "reasoning": f"Code implementation found across {len(evidence)} file(s) with high match relevance."
            }
        elif top_score > 1.0:
            return {
                "status": "PARTIAL",
                "score": 0.5,
                "reasoning": "Some related code functions were located, but full specification match requires LLM API key validation."
            }
        else:
            return {
                "status": "CANNOT VERIFY",
                "score": 0.25,
                "reasoning": "Potential relevant code snippets located, but relevance score is low."
            }