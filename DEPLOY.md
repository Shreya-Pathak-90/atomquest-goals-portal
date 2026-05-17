# Deployment & Hosting Guide

Quick demo hosting (recommended):

- Push repo to GitHub.
- Deploy to Vercel (recommended for Next.js). Vercel will run serverless API routes.
- For persistent data in production, use PostgreSQL (Railway / Azure Database) and update `lib/db.js` accordingly.

Vercel steps:

1. Create a GitHub repo and push this project.
2. Sign in to Vercel, import the repo, and set build command: `npm run build` and output directory: (default)
3. Add environment variable `AQ_SECRET` for JWT secret in Vercel settings.
4. (Optional) Configure a managed Postgres and update `lib/db.js` to use it.

Local testing commands

```powershell
npm install
npm run init-db
npm run dev
```

Checklist for submission
- Live demo URL
- Repo link
- ARCHITECTURE.md diagram
- README with run steps and demo credentials
