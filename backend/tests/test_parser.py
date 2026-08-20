from app.parsers.requirement_parser import RequirementParser

def test_requirement_parser_structured():
    raw_text = """
    [REQ-001] User Authentication
    Description: Users must be able to log in using standard email and password credentials.
    Category: Security
    Priority: Must

    [REQ-002] HTTPS Communication
    Description: All network traffic should be encrypted using HTTPS protocol.
    Category: Infrastructure
    Priority: Should
    """
    
    reqs = RequirementParser.parse(raw_text)
    assert len(reqs) == 2
    
    assert reqs[0]["req_id"] == "REQ-001"
    assert reqs[0]["title"] == "User Authentication"
    assert "password" in reqs[0]["text"]
    assert reqs[0]["category"] == "Security"
    assert reqs[0]["priority"] == "Must"

    assert reqs[1]["req_id"] == "REQ-002"
    assert reqs[1]["title"] == "HTTPS Communication"
    assert reqs[1]["category"] == "Infrastructure"
    assert reqs[1]["priority"] == "Should"

def test_requirement_parser_fallback():
    raw_text = "This is a simple requirement description without any identifiers.\n\nHere is another requirement paragraph."
    reqs = RequirementParser.parse(raw_text)
    assert len(reqs) == 2
    assert reqs[0]["req_id"] == "REQ-001"
    assert "simple requirement" in reqs[0]["text"]
    assert reqs[1]["req_id"] == "REQ-002"
