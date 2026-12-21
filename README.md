# Sprint-Check (CENG413)

Requirements, epics, test cases, sprints, traceability matrix, and role-based audit logging (`PM`, `BA`, `QA`) built for VibeHub deployment.

## Team
| Name | Role |
| --- | --- |
| Ferhat Çavdar | Development & VibeHub Deployment |
| Selena Paşa | QA Testing & Verification |
| Yağmur Gökaydınoğlu | Presentation |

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