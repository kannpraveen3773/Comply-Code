# ComplyCode - Requirement Compliance Analyzer

ComplyCode is a static codebase analysis and LLM-assisted compliance auditor. It ingests software requirement documents (PDF/TXT), matches them against Java repository files using keyword & semantic similarity retrieval, and performs automated compliance checks using LLM auditors.

## 🚀 Key Features

- **Automated Requirement Extraction**: Regex-based parsing to extract requirement definitions from PDFs and text files.
- **Java Codebase Scanner**: Regex-based AST simulator extracting classes, method signatures, annotations, and JUnit test scopes.
- **Hybrid Search Retrieval**: Combines keyword overlap matching with semantic similarity matching.
- **Intelligent LLM Auditing**: Decides compliance status (Compliant, Non-Compliant, Partially-Compliant, Not-Applicable) with detailed logic and confidence rankings.
- **Side-by-Side Version Comparison**: Track compliance history and progress over multiple scan iterations.
- **HTML & Markdown Reporting**: Standalone printable and downloadable report formats.

---

## 🛠️ Getting Started

### 1. Run the Backend (FastAPI)

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server:
   ```bash
   python app/main.py
   ```
   The backend API will run at `http://localhost:8000`. Swagger API docs can be accessed at `http://localhost:8000/docs`.

### 2. Run the Frontend (React + Vite)

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

---

## 📂 Project Structure

```
requirement-compliance-analyzer/
│
├── backend/                  # FastAPI Application
│   ├── app/
│   │   ├── api/              # Route handlers
│   │   ├── compliance/       # Scorer & verification engines
│   │   ├── database/         # Database models & SQLite setup
│   │   ├── llm/              # AI audit & prompt management
│   │   ├── matching/         # Keyword & vector matching
│   │   ├── parsers/          # PDF & requirements parsers
│   │   ├── reports/          # Report formatters
│   │   └── utils/            # Logs & helper files
│   └── tests/                # Unit tests
│
├── frontend/                 # React Single Page App
│   ├── src/
│   │   ├── components/       # Visual widgets (Navbar, Cards, Gauges)
│   │   ├── pages/            # App tabs (Dashboard, Scan, History)
│   │   └── services/         # API HTTP handlers
│   └── package.json
│
├── sample-project/           # Sample test vectors (ZIP codebase and TXT specs)
└── docs/                     # Full system specifications
```
