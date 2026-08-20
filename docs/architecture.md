# Architecture Design

The **Requirement Compliance Analyzer** is structured into a clean, decoupled two-tier architecture: a React Single-Page Application (SPA) frontend and a FastAPI backend with a SQLite database.

```mermaid
graph TD
    User([User Client]) -->|Interact| Frontend[React SPA]
    Frontend -->|REST APIs / CORS| Backend[FastAPI App]
    Backend -->|CRUD| DB[(SQLite Database)]
    Backend -->|Read/Write| Storage[Uploads Storage]
    
    subgraph Backend Pipeline
        Parser[Requirement Parser] --> Matcher[Hybrid Matcher]
        Scanner[AST & Test Scanner] --> Matcher
        Matcher --> LLM[LLM Auditor Client]
        LLM --> Scorer[Compliance Scorer]
    end
```

## System Components

### 1. Backend Service
- **FastAPI Core**: Handles routing, dependencies injection, background execution.
- **SQLite Database**: Stores project mappings, parsed rules, compliance findings, and code evidences.
- **Parser Subsystem**:
  - `pdf_parser`: Reads binary PDF documents and retrieves raw text.
  - `requirement_parser`: Splits text segments using regex expressions into structured requirement rules.
- **Scanner/Analyzer Subsystem**:
  - `java_analyzer`: Traverses the uploaded directories to identify code assets.
  - `ast_analyzer`: Simulates AST extractions identifying imports, classes, methods, and annotations.
  - `test_analyzer`: Scans testing suites to determine assertion coverages and mapped requirements.
- **Matching Pipeline**:
  - `keyword_matcher`: Filters out stopwords and performs overlap checks on identifiers.
  - `embedding_matcher`: Employs semantic text embedding similarities (using TF-IDF or transformers).
- **LLM Compliance Client**:
  - Uses OpenAI or Anthropic API, or triggers offline rule-based heuristics.

### 2. Frontend Application
- **Vite & React**: Lightweight development framework.
- **Vanilla CSS**: Designed using premium glassmorphic widgets, dark modes, and glowing badges.
- **Dashboard**: Consolidates active scans, score circles, and comparison sheets.
