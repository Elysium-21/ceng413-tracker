# Sprint-Check (CENG413)

Requirements, epics, test cases, sprints, traceability matrix, and role-based audit logging (`PM`, `BA`, `QA`) built for VibeHub deployment.

- **Live App (VibeHub):** https://sprint-check.okan-uni.atptech.services
- **Database:** PostgreSQL (`DATABASE_URL` environment variable)

## Team

| Name | Role | Responsibility |
| --- | --- | --- |
| Ferhat Çavdar | **PM** | Development, repository management, architecture, and VibeHub deployment |
| Selena Paşa | **QA** | QA testing, verification, and test report |
| Yağmur Gökaydınoğlu | **BA** | Business analysis, requirements/scope alignment, and presentation |

## Architecture & Security

- **Stateless app + external DB:** Uses `DATABASE_URL` (PostgreSQL) when configured, with automatic table initialization and in-memory fallback for local/smoke checks.
- **Auth & RBAC:** Passwords hashed with `scrypt`, session cookies (`HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS), and strict role checks (`403` on unauthorized mutations; core project, epic, requirement, and sprint mutations are restricted to `PM`).
- **Health probes:** `/healthz` and `/readyz` return `200 OK` without auth middleware.
- **Config & secrets:** All runtime settings come from environment variables; no API keys or secrets are stored in source or `Dockerfile`.

## Local Run & Verification

> Note: Because `package-lock.json` is not present in the repository, use `npm install` rather than `npm ci`.

```bash
npm install
npm start
curl -sf http://localhost:8080/healthz
curl -sf http://localhost:8080/readyz


AI Usage Log
AI assistance was used during development, configuration, and testing:

Development & Deployment (PM): Used AI guidance for RBAC enforcement, Docker setup, and wiring external PostgreSQL persistence via DATABASE_URL on VibeHub.

QA & Testing (QA): Used Claude to assist with test scenarios and reporting.

AI Error & Fix: Initial run instructions suggested npm ci, which fails without package-lock.json; updated the documentation to npm install. Early deployment checks also pointed to managed database add-ons that are unavailable in this VibeHub setup, so persistence was documented via external DATABASE_URL configuration instead.