import os
from typing import Dict, Any, List
from ..utils.file_utils import read_file_content

class EvidenceHandler:
    @staticmethod
    def extract_context_snippet(project_path: str, file_path: str, line_number: int, lines_offset: int = 5) -> str:
        """Helper to extract clean evidence snippets from a source file around a specific line number."""
        full_path = os.path.join(project_path, file_path) if project_path else file_path
        content = read_file_content(full_path)
        if not content:
            return ""
            
        lines = content.splitlines()
        start = max(0, line_number - lines_offset - 1)
        end = min(len(lines), line_number + lines_offset)
        
        snippet_lines = []
        for i in range(start, end):
            prefix = "-> " if i == line_number - 1 else "   "
            snippet_lines.append(f"{i+1:4d}:{prefix}{lines[i]}")
            
        return "\n".join(snippet_lines)
