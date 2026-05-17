# AtomQuest — Goal Setting & Tracking Portal (Demo)

This is a lightweight demo prototype implementing the core flows required by the hackathon BRD: goal creation, manager approval, shared goals, and quarterly achievement capture.

Quick start (Windows):

1. Install dependencies

```powershell
npm install
```

2. Initialize DB (creates `data/atomquest.db` and seeds demo users)

```powershell
npm run init-db
```

3. Start dev server

```powershell
npm run dev
```

4. Open http://localhost:3000 and use the `Login` page to simulate `Employee`, `Manager`, and `Admin` roles.

Notes:
- This is a demo scaffold focusing on core validation rules: total weight = 100, min weight = 10, max goals = 8, manager approval locks goals.

What to include in your submission
- Live demo URL (Vercel/Netlify/Azure App Service)
- Source repository link (this project)
- Architecture diagram (see ARCHITECTURE.md)
- Demo credentials: use the `Login` page to pick seeded demo users: Alice (employee id=1), Bob (manager id=2), Carol (admin id=3)

Recommended hosting (quick)
- Frontend & API: Vercel (push this repo to GitHub and deploy) — Next.js app runs serverless functions automatically.
- Data: For the hackathon demo you can use the included JSON DB; for production use PostgreSQL (Railway/Azure Database).

Commands

```powershell
npm install
npm run init-db
npm run dev
node scripts/smoke-test.js
```

README: additional docs
- See `ARCHITECTURE.md` for the system diagram and `DEPLOY.md` for hosting steps and checklist.

Judge demo script
1. Open the login page and switch to `Employee`.
2. Create 2-3 goals, keep weights at 100%, then submit.
3. Switch to `Manager`, approve one goal, and add a check-in comment.
4. Switch to `Admin`, push a shared goal and export the CSV.
5. Show the audit log and the role-based redirects.

Smoke test
- `scripts/smoke-test.js` runs the employee → manager → admin API flow and prints a JSON summary.
