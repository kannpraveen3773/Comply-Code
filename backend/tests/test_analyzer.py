from app.analyzers.ast_analyzer import JavaASTAnalyzer
from app.analyzers.test_analyzer import JavaTestAnalyzer

def test_ast_analyzer():
    java_code = """
    package com.example;
    import org.springframework.web.bind.annotation.RestController;
    import org.springframework.web.bind.annotation.GetMapping;

    @RestController
    public class UserController {
        @GetMapping("/profile")
        public User getProfile(String userId) {
            return userService.find(userId);
        }
    }
    """
    
    ast = JavaASTAnalyzer.analyze_code(java_code)
    
    assert "org.springframework.web.bind.annotation.RestController" in ast["imports"]
    assert len(ast["classes"]) == 1
    assert ast["classes"][0]["name"] == "UserController"
    assert "RestController" in ast["classes"][0]["annotations"]
    
    assert len(ast["methods"]) == 1
    assert ast["methods"][0]["name"] == "getProfile"
    assert "GetMapping" in ast["methods"][0]["annotations"]

def test_test_analyzer():
    test_code = """
    import org.junit.Test;
    import static org.junit.Assert.assertEquals;

    public class UserTest {
        @Test
        public void testUserCreation() {
            // REQ-001: Verifies standard user profile creation
            assertEquals("admin", user.getRole());
        }
    }
    """
    
    test_meta = JavaTestAnalyzer.analyze_tests(test_code)
    
    assert test_meta["is_test_file"] is True
    assert "testUserCreation" in test_meta["test_methods"]
    assert test_meta["assertions_count"] == 1
    assert "REQ-001" in test_meta["referenced_requirements"]
