# Compliance Workflow Guide

This document outlines the step-by-step processing workflow of a codebase compliance scan.

```mermaid
sequenceDiagram
    autonumber
    User->>Frontend: Upload requirements.txt & project.zip
    Frontend->>Backend: Post files to upload routes
    Backend->>Parser: Parse text / Extract zip source
    Backend->>Database: Save Project & Requirements
    User->>Frontend: Trigger Scan
    Frontend->>Backend: Post to run endpoint
    Backend-->>Frontend: Return Pending Run ID
    
    rect rgb(30, 41, 59)
        note right of Backend: Background Execution
        Backend->>Analyzer: Scan Java directory (classes, tests, AST)
        Backend->>Retriever: Map rules to files (keyword & semantic similarity)
        Backend->>LLM: Verify mapping context & determine status
        Backend->>Scorer: Calculate overall score
        Backend->>Database: Save run results & evidence lines
    end
    
    Frontend->>Backend: Poll run status
    Backend-->>Frontend: Returns "Completed"
    Frontend->>User: Display score circle & findings list
```

## Step Details

1. **Rule Ingestion**:
   Requirements are parsed and assigned unique IDs (e.g. `REQ-001`).
2. **Repository Registration**:
   Code bases are saved in ZIP format, automatically extracted, and registered under `/uploads/project_[id]/source`.
3. **AST Static Extraction**:
   The analyzer scans `.java` source code, analyzing class signatures, function signatures, annotation usage, import scopes, and JUnit tests.
4. **Hybrid Token Retrieval**:
   Blends word match filters (excluding boilerplate terms) with semantic proximity scores.
5. **AI Auditing Verdict**:
   The LLM parses evidence snippets, compares specifications, and issues compliance statuses (Compliant, Partially-Compliant, Non-Compliant, Not-Applicable) with confidence metrics and detailed reasoning.
6. **Report Generation**:
   Exports findings to responsive glassmorphic HTML scoreboards or portable Markdown files.
