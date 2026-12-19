# Sprint-Check (CENG413)

Requirements, epics, test cases, sprints, traceability matrix, and role-based audit logging (`PM`, `BA`, `QA`) built for VibeHub deployment.

## Architecture & Security
- **Stateless app + external DB:** Uses `DATABASE_URL` (PostgreSQL) when configured, with automatic table initialization and in-memory fallback for local/smoke checks.
- **Auth & RBAC:** Passwords hashed with `scrypt`, session cookies (`HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS), and role checks (`403` on unauthorized mutations such as QA deleting requirements/epics/sprints).
- **Health probes:** `/healthz` and `/readyz` return `200 OK` without auth middleware.
- **Config & secrets:** All runtime settings come from environment variables; no API keys or secrets are stored in source or `Dockerfile`.

## Local Run & Verification
```bash
npm ci
npm start
curl -sf http://localhost:8080/healthz
curl -sf http://localhost:8080/readyz

## Docker & VibeHub Release Checklist
- Multi-stage build with pinned base image and non-root runtime user.
- `.env*` and `.local.env` excluded via `.gitignore` and `.dockerignore`.
- Secret scan and tests pass before promoting a VibeHub release.

## AI Use Log
| Tool | Task | Key Changes | Observed Mistake / Limitation | Mitigation |
| --- | --- | --- | --- | --- |
| AI Assistant | Cleanup & rubric alignment | Removed AI UI artifacts from `public/index.html`, aligned docs with Sprint-Check | Initial pass left AI labels in frontend files | Audited `public/index.html` and removed remaining AI controls |