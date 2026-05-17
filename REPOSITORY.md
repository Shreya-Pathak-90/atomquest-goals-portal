# Repository Setup

This project is packaged as a hackathon submission repository for the AtomQuest Goals Portal.

## Included
- Next.js app with employee, manager, and admin role-based pages
- JSON-backed demo database seeded from `scripts/init-db.js`
- Role-protected server-side pages and JWT demo auth
- Dashboard UI polish, submission checklist, architecture notes, and deploy guide
- Smoke-test scripts for the main demo flow

## Suggested repo structure
- `pages/` — app screens and API routes
- `components/` — shared UI shell and header
- `lib/` — auth, DB, and scoring helpers
- `scripts/` — seed and smoke-test scripts
- `data/` — local demo data only
- `ARCHITECTURE.md`, `DEPLOY.md`, `SUBMISSION_CHECKLIST.md` — submission docs

## Commit starter
1. `git init`
2. `git add .`
3. `git commit -m "Initial AtomQuest submission"`

## Notes
- Do not commit `node_modules/`, `.next/`, or local `data/*.db` files.
- For the submission, include the README, architecture diagram, deploy guide, screenshots, and demo script.
