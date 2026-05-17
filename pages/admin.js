import {useState,useEffect} from 'react'
import Link from 'next/link'
import DashboardShell, {NavLink} from '../components/DashboardShell'
const db = require('../lib/db')
const {getUserFromReq} = require('../lib/auth')

export default function Admin(){
  const [msg,setMsg] = useState('')
  const [form,setForm] = useState({title:'',description:'',uom:'Numeric',target:'',weight:10,recipients:''})
  const [audit, setAudit] = useState([])
  const [cycles, setCycles] = useState(null)
  const [cyclesForm, setCyclesForm] = useState({})

  async function refreshAudit(){
    const res = await fetch('/api/audit'); const j = await res.json(); setAudit(j)
  }

  async function loadCycles(){
    const res = await fetch('/api/admin/cycles'); const j = await res.json(); setCycles(j); setCyclesForm(j)
  }

  async function saveCycles(){
    const res = await fetch('/api/admin/cycles', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(cyclesForm)})
    const j = await res.json(); setMsg(j.message); loadCycles()
  }

  async function unlock(goalId){
    const res = await fetch('/api/admin/unlock', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({goal_id:goalId, admin_id:3})})
    const j = await res.json(); setMsg(j.message); refreshAudit()
  }

  async function downloadCsv(){
    window.location = '/api/export/achievements'
  }

  async function pushShared(){
    const res = await fetch('/api/goals/shared', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(form)})
    const j = await res.json(); setMsg(j.message)
  }

  return (
    <DashboardShell
      title="Manage company goals, cycle dates, unlocks, and audit trails."
      subtitle="HR / Admin workspace"
      actions={<Link className="btn secondary" href="/login">Switch profile</Link>}
      sidebar={
        <div className="stack">
          <div className="sidebar-card">
            <h3>Workspace</h3>
            <div className="nav">
              <NavLink href="/employee">Employee view <span className="hint">Goals</span></NavLink>
              <NavLink href="/manager">Manager view <span className="hint">Approvals</span></NavLink>
              <NavLink href="/admin" active>Admin hub <span className="hint">HR</span></NavLink>
            </div>
          </div>
          <div className="sidebar-card">
            <h3>Governance</h3>
            <div className="stat-list">
              <div className="stat-row"><div className="label"><span>Audit entries</span><span>{audit.length}</span></div><div className="progress"><span style={{width: `${Math.min(100, audit.length * 12)}%`}} /></div></div>
              <div className="stat-row"><div className="label"><span>Cycles loaded</span><span>{cycles ? Object.keys(cycles).length : 0}</span></div><div className="progress"><span style={{width: `${cycles ? 100 : 20}%`}} /></div></div>
            </div>
          </div>
        </div>
      }
      rightRail={
        <div className="stack">
          <div className="rail-card">
            <h3>Governance checklist</h3>
            <div className="stack">
              <div className="pill">Shared goal rollout</div>
              <div className="pill">Cycle window maintenance</div>
              <div className="pill">Audit & export readiness</div>
            </div>
          </div>
          <div className="rail-card">
            <h3>Admin snapshot</h3>
            <div className="stat-list">
              <div className="stat-row">
                <div className="label"><span>Audit log count</span><span>{audit.length}</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, audit.length * 12)}%`}} /></div>
              </div>
              <div className="stat-row">
                <div className="label"><span>Cycle windows</span><span>{cycles ? Object.keys(cycles).length : 0}</span></div>
                <div className="progress"><span style={{width: `${cycles ? 100 : 18}%`}} /></div>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <div className="notice">{msg || 'Shared goals can be adjusted by recipients while preserving the master objective.'}</div>

      <div className="two-col">
        <section className="card">
          <div className="section-title"><h2>Push shared KPI</h2><span className="pill">Broadcast goal</span></div>
          <div className="split">
            <div>
              <label>Title <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Improve response time" /></label>
              <label>UoM <select value={form.uom} onChange={e=>setForm({...form,uom:e.target.value})}><option>Numeric</option><option>%</option><option>Timeline</option><option>Zero</option></select></label>
              <label>Weight <input type="number" value={form.weight} onChange={e=>setForm({...form,weight:parseInt(e.target.value||0)})} /></label>
            </div>
            <div>
              <label>Description <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe the company-wide objective." /></label>
              <label>Target <input value={form.target} onChange={e=>setForm({...form,target:e.target.value})} /></label>
              <label>Recipients (user IDs, comma-separated) <input value={form.recipients} onChange={e=>setForm({...form,recipients:e.target.value})} /></label>
            </div>
          </div>
          <div className="toolbar">
            <button onClick={pushShared}>Push shared goal</button>
            <button className="secondary" onClick={downloadCsv}>Download CSV</button>
          </div>
        </section>

        <section className="stack">
          <div className="card">
            <div className="section-title"><h2>Audit logs</h2><button className="secondary" onClick={refreshAudit}>Refresh</button></div>
            {audit.length === 0 ? (
              <div className="empty-state">
                <h3>No audit entries yet</h3>
                <p>Approvals, unlocks, and shared-goal updates will appear here automatically.</p>
              </div>
            ) : (
            <div className="stack">
              {audit.map(a=> (
                <div key={a.id} className="card" style={{background:'rgba(255,255,255,0.04)'}}>
                  <div className="card-head">
                    <div>
                      <b>{a.change}</b>
                      <div className="muted">Goal {a.goal_id} · by {a.changed_by}</div>
                    </div>
                    <span className="pill">{a.ts}</span>
                  </div>
                  <div className="muted">{a.note}</div>
                </div>
              ))}
            </div>
            )}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="section-title"><h2>Cycle management</h2><button className="secondary" onClick={loadCycles}>Load cycles</button></div>
        {cycles ? (
        <div className="split">
          {Object.keys(cycles).map(k=> (
            <div key={k} className="card" style={{background:'rgba(255,255,255,0.04)'}}>
              <div className="card-head"><h3>{k}</h3><span className="pill">Cycle window</span></div>
              <label>Start <input value={cyclesForm[k]?.start||''} onChange={e=>setCyclesForm({...cyclesForm, [k]: {...cyclesForm[k], start:e.target.value}})} /></label>
              <label>End <input value={cyclesForm[k]?.end||''} onChange={e=>setCyclesForm({...cyclesForm, [k]: {...cyclesForm[k], end:e.target.value}})} /></label>
            </div>
          ))}
        </div>
        ) : (
          <div className="empty-state" style={{marginTop:12}}>
            <h3>Load cycle windows</h3>
            <p>Use the button above to inspect or update the active quarterly windows.</p>
          </div>
        )}
        <button onClick={saveCycles}>Save cycles</button>
      </section>
    </DashboardShell>
  )
}

export async function getServerSideProps({req}){
  const user = await getUserFromReq(req, db)
  if(!user) return { redirect: { destination: '/login', permanent: false } }
  if(user.role !== 'admin') return { redirect: { destination: `/${user.role}`, permanent: false } }
  return { props: {} }
}
