import Link from 'next/link'

function NavLink({href, active, children}){
  return <Link href={href} className={active ? 'active' : ''}>{children}</Link>
}

export default function DashboardShell({title, subtitle, sidebar, actions, children, rightRail}){
  return (
    <div className="dashboard-shell">
      <section className="hero">
        <div className="page-kicker">{subtitle}</div>
        <div className="card-head">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="toolbar">{actions}</div>
        </div>
      </section>

      <div className="dashboard-grid">
        <aside className="sidebar">
          {sidebar}
        </aside>
        <main className="dashboard-main">
          {children}
        </main>
        {rightRail ? <aside className="right-rail">{rightRail}</aside> : null}
      </div>
    </div>
  )
}

export { NavLink }