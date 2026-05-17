# Architecture — AtomQuest Goal Portal

```mermaid
flowchart LR
  User[Users (Employee / Manager / Admin)] -->|HTTPS| Web[Next.js App (Frontend + API)]
  Web -->|Reads/Writes| JSONDB[Lightweight JSON DB (demo)]
  Web -->|Optional| Postgres[Postgres (Production)]
  Web -->|Optional| AzureAD[Microsoft Entra ID]
  Web -->|Optional| Email/Teams[Email & Teams Notifications]
  Admin[Admin UI] --> Web
  Manager[Manager UI] --> Web
  Employee[Employee UI] --> Web
```

Notes:
- For the demo we use a local JSON DB (`data/db.json`). For production, replace with PostgreSQL.
- Authentication: demo uses JWT tokens; for production integrate Microsoft Entra ID SSO.
