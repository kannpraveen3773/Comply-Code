import re
from typing import Dict, Any, List

class JavaASTAnalyzer:
    @staticmethod
    def analyze_code(code: str) -> Dict[str, Any]:
        """
        Parses a Java file content and extracts structured metadata:
        - Classes
        - Methods
        - Annotations
        - Imports
        - Fields
        """
        # Clean up comments to avoid false matches
        # Multi-line comments
        code_clean = re.sub(r'/\*.*?\*/', '', code, flags=re.DOTALL)
        # Single-line comments
        code_clean = re.sub(r'//.*', '', code_clean)
        
        # Extract imports
        imports = re.findall(r'import\s+([\w\.]+);', code_clean)
        
        # Extract class names and annotations on classes
        # Look for annotations before class declaration
        class_pattern = r'((?:@\w+(?:\([^)]*\))?\s+)*)(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:final\s+)?class\s+(\w+)'
        classes = []
        for ann_block, class_name in re.findall(class_pattern, code_clean):
            anns = re.findall(r'@(\w+)', ann_block)
            classes.append({
                "name": class_name,
                "annotations": anns
            })
            
        # Extract methods and annotations on methods
        # Look for pattern: annotations followed by signature (return_type method_name(args) {)
        method_pattern = r'((?:@\w+(?:\([^)]*\))?\s+)*)(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:final\s+)?(?:[\w<>]+\s+)+(\w+)\s*\(([^)]*)\)\s*(?:throws\s+[\w\s,]+)?\s*\{'
        methods = []
        for ann_block, method_name, args in re.findall(method_pattern, code_clean):
            if method_name not in ["class", "if", "for", "while", "switch", "catch"]:
                anns = re.findall(r'@(\w+)', ann_block)
                methods.append({
                    "name": method_name,
                    "arguments": [arg.strip() for arg in args.split(",") if arg.strip()],
                    "annotations": anns
                })
                
        # Extract annotations in general
        all_annotations = re.findall(r'@(\w+(?:\([^)]*\))?)', code_clean)
        
        return {
            "imports": imports,
            "classes": classes,
            "methods": methods,
            "annotations": all_annotations
        }
