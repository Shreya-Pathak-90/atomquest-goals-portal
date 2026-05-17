import Link from 'next/link'
export default function Home(){
  return (
    <div className="page">
      <section className="hero">
        <div className="page-kicker">Hackathon finalist pitch</div>
        <h1>AtomQuest turns performance management into a clear, auditable workflow.</h1>
        <p>
          A polished portal for setting measurable goals, routing approvals, tracking quarterly
          updates, and giving HR a complete audit trail — built to demo well and scale cleanly.
        </p>
        <div className="hero-actions">
          <Link className="btn" href="/login">Open Demo Login</Link>
          <Link className="btn secondary" href="/employee">Explore Employee Flow</Link>
        </div>
      </section>

      <section className="metrics">
        <div className="metric"><b>3</b><span className="muted">Role-based experiences</span></div>
        <div className="metric"><b>100%</b><span className="muted">Goal weight validation</span></div>
        <div className="metric"><b>Q1–Q4</b><span className="muted">Quarterly check-ins</span></div>
        <div className="metric"><b>Audit</b><span className="muted">Approval history & unlocks</span></div>
      </section>

      <section className="section">
        <div className="section-title">
          <h2>Choose a workspace</h2>
          <span className="pill">Fast demo · seeded roles</span>
        </div>
        <div className="grid">
          <div className="card">
            <h3>Employee</h3>
            <p>Create goals, submit for approval, and add quarterly achievements.</p>
            <Link className="btn secondary" href="/employee">Open Employee View</Link>
          </div>
          <div className="card">
            <h3>Manager</h3>
            <p>Review submissions, approve or return goals, and comment on progress.</p>
            <Link className="btn secondary" href="/manager">Open Manager View</Link>
          </div>
          <div className="card">
            <h3>Admin / HR</h3>
            <p>Push shared goals, manage cycles, unlock goals, and review audit logs.</p>
            <Link className="btn secondary" href="/admin">Open Admin View</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-title">
          <h2>Judge flow</h2>
          <span className="pill">60-second walkthrough</span>
        </div>
        <div className="grid grid-2">
          <div className="card">
            <h3>1. Employee</h3>
            <p>Create a goal, keep total weight at 100%, and submit for approval.</p>
          </div>
          <div className="card">
            <h3>2. Manager</h3>
            <p>Approve or return goals, then add quarterly progress comments.</p>
          </div>
          <div className="card">
            <h3>3. Admin</h3>
            <p>Push shared goals, manage cycles, unlock goals, and export CSV evidence.</p>
          </div>
          <div className="card">
            <h3>Why it stands out</h3>
            <p>Role-based access, clear validation, audit logs, clean UI, and fast local setup.</p>
          </div>
        </div>
      </section>

      <div className="notice">Initialize the demo data with <code>npm run init-db</code> before using the portal locally.</div>
    </div>
  )
}
