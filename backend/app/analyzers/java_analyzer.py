import os
from typing import Dict, Any, List
from .ast_analyzer import JavaASTAnalyzer
from .test_analyzer import JavaTestAnalyzer
from ..utils.file_utils import find_files_by_extension, read_file_content
from ..utils.logger import get_logger

logger = get_logger("java_analyzer")

class JavaProjectAnalyzer:
    @staticmethod
    def analyze_project(project_path: str) -> Dict[str, Any]:
        """
        Analyzes all Java files in the project path and extracts structural metadata
        and test information.
        """
        logger.info(f"Starting analysis on project: {project_path}")
        java_files = find_files_by_extension(project_path, ".java")
        
        project_analysis = {
            "files_analyzed": len(java_files),
            "source_files": {},
            "test_files": {},
            "classes": [],
            "methods": [],
            "imports": set(),
            "annotations": set(),
            "test_methods": [],
            "assertions_count": 0,
            "test_referenced_requirements": set()
        }

        for file_path in java_files:
            relative_path = os.path.relpath(file_path, project_path)
            content = read_file_content(file_path)
            
            # AST Analysis
            ast_results = JavaASTAnalyzer.analyze_code(content)
            
            # Test Analysis
            test_results = JavaTestAnalyzer.analyze_tests(content)
            
            file_meta = {
                "path": relative_path,
                "ast": ast_results,
                "is_test": test_results["is_test_file"]
            }

            if test_results["is_test_file"]:
                project_analysis["test_files"][relative_path] = file_meta
                project_analysis["test_methods"].extend(test_results["test_methods"])
                project_analysis["assertions_count"] += test_results["assertions_count"]
                project_analysis["test_referenced_requirements"].update(test_results["referenced_requirements"])
            else:
                project_analysis["source_files"][relative_path] = file_meta
                
            # Aggregate generic data
            for cls in ast_results["classes"]:
                project_analysis["classes"].append({
                    "name": cls["name"],
                    "file": relative_path,
                    "annotations": cls["annotations"]
                })
            for meth in ast_results["methods"]:
                project_analysis["methods"].append({
                    "name": meth["name"],
                    "file": relative_path,
                    "annotations": meth["annotations"]
                })
            project_analysis["imports"].update(ast_results["imports"])
            # Strip arguments from annotations in aggregated set
            clean_annotations = [ann.split("(")[0] for ann in ast_results["annotations"]]
            project_analysis["annotations"].update(clean_annotations)

        # Convert sets to lists for JSON serialization
        project_analysis["imports"] = list(project_analysis["imports"])
        project_analysis["annotations"] = list(project_analysis["annotations"])
        project_analysis["test_referenced_requirements"] = list(project_analysis["test_referenced_requirements"])

        logger.info(f"Completed analysis. Analyzed {project_analysis['files_analyzed']} java files.")
        return project_analysis
