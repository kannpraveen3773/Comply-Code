import os
import re
from typing import List, Dict, Any


class ProjectScanner:
    """
    Scans a source code directory (e.g., Java projects) to extract
    file paths, class definitions, methods, and full file contents for analysis.
    """

    IGNORE_DIRS = {
        ".git", ".idea", ".vscode", "node_modules", "target", 
        "build", ".venv", "__pycache__", "bin", "out"
    }

    ALLOWED_EXTENSIONS = {".java", ".py", ".kt", ".xml", ".properties", ".json"}

    def __init__(self, project_path: str):
        self.project_path = project_path

    def scan(self) -> List[Dict[str, Any]]:
        """
        Traverses the project folder and collects structural code metadata.
        """
        if not os.path.exists(self.project_path):
            raise FileNotFoundError(f"Project path does not exist: {self.project_path}")

        code_entities = []

        for root, dirs, files in os.walk(self.project_path):
            # Exclude ignored directories
            dirs[:] = [d for d in dirs if d not in self.IGNORE_DIRS]

            for file in files:
                ext = os.path.splitext(file)[1].lower()
                if ext in self.ALLOWED_EXTENSIONS:
                    file_path = os.path.join(root, file)
                    rel_path = os.path.relpath(file_path, self.project_path)
                    
                    try:
                        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                            content = f.read()

                        # Extract metadata for Java/source files
                        classes, methods = self._extract_structure(content, ext)

                        code_entities.append({
                            "file_path": rel_path,
                            "full_path": file_path,
                            "extension": ext,
                            "classes": classes,
                            "methods": methods,
                            "content": content
                        })
                    except Exception as e:
                        print(f"Warning: Failed to scan file {file_path}: {e}")

        return code_entities

    def _extract_structure(self, content: str, ext: str):
        """
        Basic regex structure extractor for classes and methods.
        """
        classes = []
        methods = []

        if ext in {".java", ".kt"}:
            # Find class names
            class_matches = re.findall(r'(?:public|protected|private)?\s*(?:abstract|final)?\s*class\s+([A-Za-z0-9_]+)', content)
            classes = list(set(class_matches))

            # Find method declarations
            method_matches = re.findall(r'(?:public|protected|private)\s+[\w<>, \[\]]+\s+([A-Za-z0-9_]+)\s*\([^)]*\)', content)
            methods = list(set(method_matches))

        elif ext == ".py":
            class_matches = re.findall(r'^class\s+([A-Za-z0-9_]+)', content, re.MULTILINE)
            method_matches = re.findall(r'def\s+([A-Za-z0-9_]+)\s*\(', content)
            classes = list(set(class_matches))
            methods = list(set(method_matches))

        return classes, methods