from app.matching.keyword_matcher import KeywordMatcher

def test_keyword_matcher_keywords():
    req_text = "The system shall implement User authentication and validation mechanisms."
    keywords = KeywordMatcher.extract_keywords(req_text)
    
    assert "authentication" in keywords
    assert "validation" in keywords
    # stop words like "the", "shall" should be excluded
    assert "the" not in keywords
    assert "shall" not in keywords

def test_keyword_matcher_match():
    req_text = "Encrypt database passwords using standard hash algorithms."
    project_analysis = {
        "source_files": {
            "src/main/java/SecurityUtils.java": {
                "ast": {
                    "imports": ["java.security.MessageDigest"],
                    "classes": [{"name": "SecurityUtils", "annotations": []}],
                    "methods": [{"name": "hashPassword", "annotations": []}],
                    "annotations": []
                }
            }
        }
    }
    
    matches = KeywordMatcher.match(req_text, project_analysis)
    
    assert len(matches) > 0
    assert matches[0]["file_path"] == "src/main/java/SecurityUtils.java"
    assert "hashPassword" in matches[0]["evidence_snippet"]
