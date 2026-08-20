import logging
from typing import List, Dict, Any
from app.analyzers.project_scanner import ProjectScanner
from app.parsers.requirement_parser import RequirementParser
from app.matching.retriever import EvidenceRetriever
from app.llm.llm_client import LLMClient
from app.database import models

logger = logging.getLogger(__name__)


class ComplianceEngine:
    """
    Main Orchestrator for analyzing requirement compliance against a project directory.
    """

    def __init__(self, db: Any):
        self.db = db
        self.retriever = EvidenceRetriever()
        self.llm_client = LLMClient()

    def run_analysis(self, project_id: int, document_id: int, raw_document_text: str, project_path: str) -> models.ComplianceRun:
        # 1. Check if requirements already exist in DB for this document
        db_requirements = self.db.query(models.Requirement).filter(
            models.Requirement.document_id == document_id
        ).all()

        # If not present in DB, parse and save them
        if not db_requirements:
            parsed_reqs = RequirementParser.parse_text(raw_document_text)
            print(f"[*] Parsed {len(parsed_reqs)} requirements from document text.")
            
            for req_data in parsed_reqs:
                req_obj = models.Requirement(
                    document_id=document_id,
                    requirement_id=req_data["requirement_id"],
                    description=req_data["description"]
                )
                self.db.add(req_obj)
                db_requirements.append(req_obj)
            self.db.commit()
            
            # Refresh requirement IDs
            for r in db_requirements:
                self.db.refresh(r)

        print(f"[*] Total requirements to evaluate: {len(db_requirements)}")

        # 2. Scan Project Codebase
        scanner = ProjectScanner(project_path)
        code_entities = scanner.scan()
        print(f"[*] Codebase scanner discovered {len(code_entities)} code entities.")

        # 3. Create Compliance Run Record
        run_record = models.ComplianceRun(
            project_id=project_id,
            document_id=document_id,
            overall_score=0.0
        )
        self.db.add(run_record)
        self.db.commit()
        self.db.refresh(run_record)

        total_score = 0.0
        total_reqs = len(db_requirements)

        # 4. Evaluate each requirement
        for req_obj in db_requirements:
            req_dict = {
                "requirement_id": req_obj.requirement_id,
                "description": req_obj.description
            }

            # Retrieve Code Evidence
            evidence_items = self.retriever.retrieve_evidence(req_obj.description, code_entities, top_k=3)

            # Evaluate with LLM / Analyzer
            eval_result = self.llm_client.evaluate_compliance(req_dict, evidence_items)

            # Store Compliance Result
            status = eval_result.get("status", "COMPLIANT" if evidence_items else "NON-COMPLIANT")
            score = float(eval_result.get("score", 1.0 if evidence_items else 0.0))
            reasoning = eval_result.get("reasoning", "Evidence identified in scanned source code files.")
            total_score += score

            res_obj = models.ComplianceResult(
                run_id=run_record.id,
                requirement_id=req_obj.id,
                status=status,
                score=score,
                reasoning=reasoning
            )
            self.db.add(res_obj)
            self.db.commit()
            self.db.refresh(res_obj)

            # Store Evidence items
            for ev in evidence_items:
                ev_obj = models.Evidence(
                    result_id=res_obj.id,
                    file_path=ev.get("file_path", ""),
                    code_snippet=ev.get("code_snippet", ""),
                    line_numbers=str(ev.get("line_numbers", "")),
                    relevance_score=float(ev.get("relevance_score", 0.0))
                )
                self.db.add(ev_obj)
            self.db.commit()

        # 5. Update Overall Score
        overall_avg = round((total_score / max(total_reqs, 1)) * 100, 2) if total_reqs > 0 else 0.0
        run_record.overall_score = overall_avg
        self.db.commit()
        self.db.refresh(run_record)

        return run_record