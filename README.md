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
- **Auth & RBAC:** Passwords hashed with `scrypt`, session cookies (`HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS), and server-side role checks that answer `403` on unauthorized mutations:
  - Projects, epics, sprints, sprint scope, and team roles: `PM` only.
  - Requirements (create, edit, delete): `PM` and `BA`.
  - Test cases and test runs: `PM`, `BA`, and `QA`.
  - A requirement can only move to an epic of its own project.
- **Accounts:** The role sent at sign-up is ignored. The first account becomes `PM` while no PM exists; every later account starts as `QA`, and a PM assigns roles in the **Team** dialog (`PATCH /api/users/:id/role`). The last PM cannot be demoted.
- **Security headers:** `Content-Security-Policy` (scripts only from the app itself, see `public/app.js`, plus the Cloudflare Web Analytics beacon that Cloudflare injects in front of VibeHub), `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy`.
- **Health probes:** `/healthz` and `/readyz` return `200 OK` without auth middleware.
- **Config & secrets:** All runtime settings come from environment variables; no API keys or secrets are stored in source or `Dockerfile`.

## Local Run & Verification

```bash
npm ci
npm test
npm start
curl -sf http://localhost:8080/healthz
curl -sf http://localhost:8080/readyz
```

`npm test` runs the status-rule unit tests (`logic.test.js`) and the API permission tests (`rbac.test.js`, which starts the server in in-memory mode).

## CI

`.github/workflows/ci.yml` runs on every push and pull request: `npm ci`, `npm test`, `npm audit --audit-level=high`, a Trivy scan of the repository for secrets and vulnerable dependencies, `docker build`, and a Trivy scan of the built image. HIGH or CRITICAL findings fail the run. The Docker base image is pinned to `node:22.24.0-alpine3.25` with its digest.

## AI Usage Log

| Who | Tool | Task | What changed | Mistake the tool made |
| --- | --- | --- | --- | --- |
| Ferhat Çavdar (PM) | Gemini | Developing the whole application: RBAC enforcement, Docker setup, and PostgreSQL persistence via `DATABASE_URL` on VibeHub | Server, UI, Dockerfile, and VibeHub configuration | Suggested `npm ci` while the repo had no `package-lock.json`; also pointed to managed database add-ons that are not available in this VibeHub setup, so persistence was wired through an external `DATABASE_URL` instead |
| Selena Paşa (QA) | Claude | Deriving the test list from the course slides, running the tests, taking screenshots, and writing the test report; it also guided her step by step to connect PostgreSQL on VibeHub | Test report (rounds of 19 and 21 Dec) and the PostgreSQL connection | It thought a test had not been saved because the test was not visible in a screenshot, but the page was only cut off at the bottom |
| Yağmur Gökaydınoğlu (BA) | Claude | Checking the project against the course rules, preparing the presentation, and the fixes in this README's RBAC, CI, Dockerfile, and security header sections | `server.js`, `public/app.js`, `rbac.test.js`, `Dockerfile`, `.github/workflows/ci.yml`, `README.md` | The first generated slide deck could not be opened in Keynote because a notes-master entry was missing; fixed by adding it |