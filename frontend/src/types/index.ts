export interface Project {
  id: number;
  name: string;
  description?: string;
  version: string;
  path?: string;
  created_at: string;
}

export interface RequirementDocument {
  id: number;
  filename: string;
  file_path: string;
  created_at: string;
}

export interface Requirement {
  id: number;
  req_id: string;
  title: string;
  text: string;
  category: string;
  priority: string;
  doc_id: number;
  created_at: string;
}

export interface EvidenceItem {
  id: number;
  file_path: string;
  line_number?: number;
  code_snippet?: string;
  match_type: string;
}

export interface ComplianceResult {
  id: number;
  run_id: number;
  requirement_id: number;
  status: 'Compliant' | 'Non-Compliant' | 'Partially-Compliant' | 'Not-Applicable';
  confidence_score: number;
  rationale?: string;
  requirement: Requirement;
  evidence: EvidenceItem[];
}

export interface ComplianceRun {
  id: number;
  project_id: number;
  overall_score: number;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed';
  created_at: string;
  results: ComplianceResult[];
}

export interface ComplianceRunSummary {
  id: number;
  project_id: number;
  overall_score: number;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed';
  created_at: string;
}

export interface VersionCompareRun {
  run_id: number;
  project_name: string;
  version: string;
  overall_score: number;
  created_at: string;
}

export interface VersionCompareHistoryItem {
  status: string;
  score: number;
  rationale: string;
}

export interface VersionCompareRequirement {
  req_id: string;
  title: string;
  category: string;
  priority: string;
  history: VersionCompareHistoryItem[];
}

export interface VersionComparison {
  runs: VersionCompareRun[];
  requirements: VersionCompareRequirement[];
}
