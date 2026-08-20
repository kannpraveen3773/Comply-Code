from typing import Dict, Any, List

class ReportFormatter:
    @staticmethod
    def to_markdown(run_data: Dict[str, Any]) -> str:
        """Formats a compliance run into a readable Markdown report."""
        project = run_data.get("project", {})
        results = run_data.get("results", [])
        
        md = []
        md.append(f"# Compliance Audit Report: {project.get('name', 'N/A')}")
        md.append(f"**Version**: {project.get('version', 'N/A')}")
        md.append(f"**Overall Compliance Score**: {run_data.get('overall_score', 0.0)}%")
        md.append(f"**Status**: {run_data.get('status', 'N/A')}")
        md.append(f"**Date**: {run_data.get('created_at', 'N/A')}")
        md.append("\n---\n")
        
        # Summary of results
        compliant_count = sum(1 for r in results if r.status == "Compliant")
        partial_count = sum(1 for r in results if r.status == "Partially-Compliant")
        non_count = sum(1 for r in results if r.status == "Non-Compliant")
        na_count = sum(1 for r in results if r.status == "Not-Applicable")
        
        md.append("## Executive Summary")
        md.append("| Status | Count |")
        md.append("|---|---|")
        md.append(f"| Compliant | {compliant_count} |")
        md.append(f"| Partially-Compliant | {partial_count} |")
        md.append(f"| Non-Compliant | {non_count} |")
        md.append(f"| Not-Applicable | {na_count} |")
        md.append("\n---\n")
        
        md.append("## Detailed Compliance Findings")
        for res in results:
            req = res.requirement
            status_emoji = {
                "Compliant": "✅ Compliant",
                "Partially-Compliant": "⚠️ Partially-Compliant",
                "Non-Compliant": "❌ Non-Compliant",
                "Not-Applicable": "⚪ Not-Applicable"
            }.get(res.status, "❓ Unknown")
            
            md.append(f"### {req.req_id}: {req.title}")
            md.append(f"- **Category**: {req.category}")
            md.append(f"- **Priority**: {req.priority}")
            md.append(f"- **Status**: {status_emoji} (Confidence: {res.confidence_score:.2f})")
            md.append(f"\n**Requirement Description**:\n> {req.text}\n")
            md.append(f"**Rationale**:\n{res.rationale}\n")
            
            if res.evidence:
                md.append("**Evidence Found**:")
                for ev in res.evidence:
                    md.append(f"- File: `{ev.file_path}` (Line {ev.line_number or 1})")
                    if ev.code_snippet:
                        md.append("```java")
                        md.append(ev.code_snippet)
                        md.append("```")
            md.append("\n---\n")
            
        return "\n".join(md)
