from typing import Any


class ReportGenerator:
    """
    Generates downloadable HTML and Markdown compliance reports.
    """

    @staticmethod
    def generate_html(run_data: Any) -> str:
        results = getattr(run_data, "results", [])
        overall_score = getattr(run_data, "overall_score", 0.0) or 0.0

        rows = ""
        for res in results:
            status = getattr(res, "status", "CANNOT VERIFY")
            score = getattr(res, "score", 0.0)
            reasoning = getattr(res, "reasoning", "")
            req_id = getattr(res.requirement, "requirement_id", f"REQ-{res.requirement_id}") if getattr(res, "requirement", None) else f"REQ-{res.requirement_id}"

            status_color = "#28a745" if status == "FULL" else "#ffc107" if status == "PARTIAL" else "#dc3545" if status == "NOT COMPLIANT" else "#6c757d"

            rows += f"""
            <tr>
                <td><strong>{req_id}</strong></td>
                <td><span style="color: white; background-color: {status_color}; padding: 4px 8px; border-radius: 4px;">{status}</span></td>
                <td>{score}</td>
                <td>{reasoning}</td>
            </tr>
            """

        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Compliance Report - Run #{getattr(run_data, 'id', '')}</title>
            <style>
                body {{ font-family: Arial, sans-serif; margin: 40px; background-color: #f8f9fa; color: #333; }}
                h1 {{ color: #007bff; }}
                table {{ width: 100%; border-collapse: collapse; margin-top: 20px; background: white; }}
                th, td {{ padding: 12px; border: 1px solid #dee2e6; text-align: left; }}
                th {{ background-color: #e9ecef; }}
                .score {{ font-size: 1.2em; font-weight: bold; margin-bottom: 20px; }}
            </style>
        </head>
        <body>
            <h1>ComplyCode Requirement Compliance Report</h1>
            <div class="score">Overall Score: {overall_score}%</div>
            <table>
                <thead>
                    <tr>
                        <th>Requirement ID</th>
                        <th>Status</th>
                        <th>Score</th>
                        <th>Reasoning</th>
                    </tr>
                </thead>
                <tbody>
                    {rows if rows else '<tr><td colspan="4">No detailed results found.</td></tr>'}
                </tbody>
            </table>
        </body>
        </html>
        """