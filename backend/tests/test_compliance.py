from app.compliance.scorer import ComplianceScorer

def test_compliance_scorer_all_compliant():
    results = [
        {"status": "Compliant", "priority": "Must"},
        {"status": "Compliant", "priority": "Should"},
        {"status": "Compliant", "priority": "May"}
    ]
    score = ComplianceScorer.calculate_score(results)
    assert score == 100.0

def test_compliance_scorer_mixed():
    results = [
        {"status": "Compliant", "priority": "Must"},            # Weight 3, Score 1.0 -> 3.0
        {"status": "Partially-Compliant", "priority": "Should"}, # Weight 2, Score 0.5 -> 1.0
        {"status": "Non-Compliant", "priority": "May"}          # Weight 1, Score 0.0 -> 0.0
    ]
    # Total Weight: 3 + 2 + 1 = 6
    # Earned Weight: 3*1.0 + 2*0.5 + 1*0.0 = 4.0
    # Expected: (4.0 / 6) * 100 = 66.67
    score = ComplianceScorer.calculate_score(results)
    assert score == 66.67

def test_compliance_scorer_not_applicable():
    results = [
        {"status": "Compliant", "priority": "Must"},            # Weight 3, Score 1.0 -> 3.0
        {"status": "Not-Applicable", "priority": "Should"},     # Ignored
        {"status": "Non-Compliant", "priority": "Must"}         # Weight 3, Score 0.0 -> 0.0
    ]
    # Total Weight: 3 + 3 = 6
    # Earned Weight: 3.0
    # Expected: (3.0 / 6) * 100 = 50.00
    score = ComplianceScorer.calculate_score(results)
    assert score == 50.00
