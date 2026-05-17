import {useState,useEffect} from 'react'
import Link from 'next/link'
import DashboardShell, {NavLink} from '../components/DashboardShell'
const db = require('../lib/db')
const {getUserFromReq} = require('../lib/auth')

function getUser(){
  if(typeof window==='undefined') return null
  const s = localStorage.getItem('aq_user'); return s? JSON.parse(s): null
}

export default function Manager(){
  const [user,setUser] = useState(null)
  const [submissions,setSubmissions] = useState([])
  const [achievements,setAchievements] = useState([])
  const [localWeights, setLocalWeights] = useState({})
  const [returnComments, setReturnComments] = useState({})
  const [commentDrafts, setCommentDrafts] = useState({})
  const [msg,setMsg] = useState('')

  useEffect(()=>{ setUser(getUser()); load(); },[])

  async function load(){
    const u = getUser(); if(!u) return
    const res = await fetch('/api/goals/submissions?manager_id=' + u.id)
    const j = await res.json(); setSubmissions(j)
    const res2 = await fetch('/api/achievements/list?manager_id=' + u.id)
    const a = await res2.json(); setAchievements(a)
  }

  async function approve(goalId,action,edited){
    const res = await fetch('/api/goals/approve', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({goal_id:goalId, action, edited})})
    const j = await res.json(); setMsg(j.message); load()
  }

  async function postComment(achId){
    const res = await fetch('/api/achievements', {method:'PUT', headers:{'content-type':'application/json'}, body:JSON.stringify({id:achId, comment:commentDrafts[achId] || '', status:'On Track'})})
    const j = await res.json(); setMsg(j.message); load()
  }

  return (
    <DashboardShell
      title="Review goals, protect quality, and coach quarterly progress."
      subtitle="Manager workspace"
      actions={<Link className="btn secondary" href="/login">Switch profile</Link>}
      sidebar={
        <div className="stack">
          <div className="sidebar-card">
            <h3>Workspace</h3>
            <div className="nav">
              <NavLink href="/employee">Goal sheet <span className="hint">Employee</span></NavLink>
              <NavLink href="/manager" active>Manager review <span className="hint">Current</span></NavLink>
              <NavLink href="/admin">Admin controls <span className="hint">HR</span></NavLink>
            </div>
          </div>
          <div className="sidebar-card">
            <h3>Queue status</h3>
            <div className="stat-list">
              <div className="stat-row">
                <div className="label"><span>Pending</span><span>{submissions.length}</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, submissions.length * 12)}%`}} /></div>
              </div>
              <div className="stat-row">
                <div className="label"><span>Check-ins</span><span>{achievements.length}</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, achievements.length * 10)}%`}} /></div>
              </div>
            </div>
          </div>
        </div>
      }
      rightRail={
        <div className="stack">
          <div className="rail-card">
            <h3>Review tips</h3>
            <div className="stack">
              <div className="pill">Use comments to explain returns</div>
              <div className="pill">Keep weights at or above 10%</div>
              <div className="pill">Track check-ins weekly</div>
            </div>
          </div>
          <div className="rail-card">
            <h3>Manager snapshot</h3>
            <div className="stat-list">
              <div className="stat-row">
                <div className="label"><span>Ready to review</span><span>{submissions.length}</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, submissions.length * 15)}%`}} /></div>
              </div>
              <div className="stat-row">
                <div className="label"><span>Active check-ins</span><span>{achievements.length}</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, achievements.length * 10)}%`}} /></div>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <div className="notice">{msg || 'Use the cards below to review your team.'}</div>

      <section className="section">
        <div className="section-title">
          <h2>Pending submissions</h2>
          <span className="pill">Manager review queue</span>
        </div>
        {submissions.length === 0 ? (
          <div className="empty-state">
            <h3>No submissions waiting</h3>
            <p>Once employees submit goals, they’ll show up here for approval or return.</p>
            <div className="actions">
              <Link className="btn secondary" href="/employee">Open employee workspace</Link>
            </div>
          </div>
        ) : (
        <div className="stack">
          {submissions.map(s=> (
            <div key={s.id} className="card">
              <div className="card-head">
                <div>
                  <h3>{s.title}</h3>
                  <div className="muted">{s.owner_name} · {s.description}</div>
                </div>
                <span className="pill">{s.status}</span>
              </div>
              <div className="split">
                <div><b>Target</b><div className="muted">{s.target_value}</div></div>
                <div><b>Current weight</b><div className="muted">{s.weight}%</div></div>
                <div>
                  <label>Adjust weight</label>
                  <input value={localWeights[s.id] ?? s.weight} onChange={e=>setLocalWeights({...localWeights, [s.id]: e.target.value})} />
                </div>
              </div>
              <label>Return comment</label>
              <input value={returnComments[s.id] || ''} onChange={e=>setReturnComments({...returnComments, [s.id]: e.target.value})} placeholder="Explain what needs to change" />
              <div className="toolbar">
                <button onClick={()=>{ const w = parseInt((localWeights[s.id] ?? s.weight) || 0); if(isNaN(w) || w < 10){ setMsg('Weight must be >= 10'); return } approve(s.id,'approve',{weight:w})}}>Approve</button>
                <button className="secondary" onClick={()=>approve(s.id,'return', {comment:returnComments[s.id] || ''})}>Return</button>
              </div>
            </div>
          ))}
        </div>
        )}
      </section>

      <section className="section">
        <div className="section-title">
          <h2>Quarterly check-ins</h2>
          <span className="pill">Team progress</span>
        </div>
        {achievements.length === 0 ? (
          <div className="empty-state">
            <h3>No check-ins yet</h3>
            <p>Quarterly updates will appear here once employees start logging progress.</p>
          </div>
        ) : (
        <div className="grid">
          {achievements.map(a=> (
            <div key={a.id} className="card">
              <div className="card-head">
                <div>
                  <h3>{a.goal_title}</h3>
                  <div className="muted">{a.employee} · {a.quarter}</div>
                </div>
                <span className="pill">Score {a.progress_score}</span>
              </div>
              <div className="split">
                <div><b>Actual</b><div className="muted">{a.actual_value}</div></div>
                <div><b>Comment</b><div className="muted">{a.comment || 'No comment yet'}</div></div>
              </div>
              <label>Add check-in comment</label>
              <input value={commentDrafts[a.id] || ''} onChange={e=>setCommentDrafts({...commentDrafts, [a.id]: e.target.value})} placeholder="What’s on track? What needs attention?" />
              <button className="secondary" onClick={()=>{ setMsg('Check-in saved'); postComment(a.id) }}>Save comment</button>
            </div>
          ))}
        </div>
        )}
      </section>
    </DashboardShell>
  )
}

export async function getServerSideProps({req}){
  const user = await getUserFromReq(req, db)
  if(!user) return { redirect: { destination: '/login', permanent: false } }
  if(user.role !== 'manager') return { redirect: { destination: `/${user.role}`, permanent: false } }
  return { props: {} }
}
