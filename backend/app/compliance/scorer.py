from typing import List, Dict, Any

class ComplianceScorer:
    @staticmethod
    def calculate_score(results: List[Dict[str, Any]]) -> float:
        """
        Calculates the overall compliance score as a percentage (0.0 to 100.0).
        Weights:
        - Must: Weight 3
        - Should: Weight 2
        - May: Weight 1
        
        Statuses:
        - Compliant: 1.0
        - Partially-Compliant: 0.5
        - Non-Compliant: 0.0
        - Not-Applicable: Excluded from scoring
        """
        total_weight = 0
        earned_weight = 0.0
        
        status_multipliers = {
            "Compliant": 1.0,
            "Partially-Compliant": 0.5,
            "Non-Compliant": 0.0
        }
        
        priority_weights = {
            "Must": 3,
            "Should": 2,
            "May": 1
        }

        for res in results:
            status = res.get("status", "Non-Compliant")
            if status == "Not-Applicable":
                continue
                
            priority = res.get("priority", "Must")
            weight = priority_weights.get(priority, 3)
            multiplier = status_multipliers.get(status, 0.0)
            
            total_weight += weight
            earned_weight += weight * multiplier

        if total_weight == 0:
            return 100.0  # If all are N/A, we are technically compliant
            
        return round((earned_weight / total_weight) * 100, 2)
