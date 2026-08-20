import re
from typing import Dict, Any, List

class JavaTestAnalyzer:
    @staticmethod
    def analyze_tests(code: str) -> Dict[str, Any]:
        """
        Analyzes Java files for testing setup, assertions, and test suites.
        Checks for:
        - JUnit / TestNG test annotations (@Test)
        - Assertions (Assert.assertX, assertEquals, etc.)
        - Mapped requirements (e.g. annotations or comments referencing REQ-XXX)
        """
        is_test_file = False
        test_methods = []
        assertions_count = 0
        referenced_requirements = []

        # Clean comments but keep a copy for scanning req references
        code_with_comments = code
        code_clean = re.sub(r'/\*.*?\*/', '', code, flags=re.DOTALL)
        code_clean = re.sub(r'//.*', '', code_clean)

        # Check imports for JUnit or TestNG
        if any(imp in code_clean for imp in ["org.junit", "org.testng", "junit.framework"]):
            is_test_file = True

        # Find @Test annotations
        test_matches = re.findall(r'@Test\s+(?:public\s+|private\s+|protected\s+)?(?:void\s+)?(\w+)\s*\(', code_clean)
        if test_matches:
            is_test_file = True
            test_methods.extend(test_matches)

        # Fallback test method names: testXxx
        if not test_methods:
            fallback_matches = re.findall(r'(?:public\s+)?void\s+(test\w+)\s*\(', code_clean)
            if fallback_matches:
                test_methods.extend(fallback_matches)
                is_test_file = True

        # Count assertion statements
        assert_pattern = r'\b(assert\w+|fail|verify|should|expect)\b'
        assertions_count = len(re.findall(assert_pattern, code_clean, re.IGNORECASE))

        # Check for requirement references in comments or annotations (e.g. @Requirement("REQ-001") or // REQ-001)
        req_pattern = r'\b(REQ-\d+)\b'
        referenced_requirements = list(set(re.findall(req_pattern, code_with_comments, re.IGNORECASE)))
        referenced_requirements = [r.upper() for r in referenced_requirements]

        return {
            "is_test_file": is_test_file,
            "test_methods": test_methods,
            "assertions_count": assertions_count,
            "referenced_requirements": referenced_requirements
        }
