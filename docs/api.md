# REST API Specification

The REST API exposes JSON-based endpoints to interact with projects, requirements, reports, and version compares.

## 1. Projects API (`/api/projects`)

- **POST `/`**: Uploads a project ZIP.
  - Form Fields: `name` (String), `description` (String), `version` (String)
  - Files: `file` (Binary ZIP)
  - Returns: `ProjectResponse`
- **GET `/`**: Lists all projects.
  - Returns: `List[ProjectResponse]`
- **GET `/{project_id}`**: Retrieves a project by ID.
- **DELETE `/{project_id}`**: Deletes a project and its workspace.

## 2. Requirements API (`/api/requirements`)

- **POST `/upload`**: Uploads and parses requirements (PDF/TXT).
  - Files: `file` (Binary PDF/TXT)
  - Returns: `List[RequirementResponse]`
- **GET `/`**: Lists all parsed requirements.
- **GET `/documents`**: Lists uploaded specification documents.
- **GET `/documents/{doc_id}`**: Lists requirements matching the document.

## 3. Analysis API (`/api/analysis`)

- **POST `/run/{project_id}`**: Triggers compliance scan.
  - Runs in background thread, returns the `ComplianceRun` status immediately.
- **GET `/runs/{project_id}`**: Lists previous run summaries.
- **GET `/run/{run_id}`**: Retrieves detailed results of a specific run.

## 4. Reports API (`/api/reports`)

- **GET `/download/{run_id}/html`**: Downloads styled standalone HTML report.
- **GET `/download/{run_id}/markdown`**: Downloads markdown report.

## 5. Versions API (`/api/versions`)

- **GET `/compare`**: Performs delta analysis.
  - Query Params: `run_ids` (List[int])
  - Returns: `VersionComparison`
