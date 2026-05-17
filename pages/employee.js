import {useState,useEffect} from 'react'
import Link from 'next/link'
import DashboardShell, {NavLink} from '../components/DashboardShell'
const db = require('../lib/db')
const {getUserFromReq} = require('../lib/auth')

function getUser(){
  if(typeof window === 'undefined') return null
  const s = localStorage.getItem('aq_user');
  return s? JSON.parse(s): null
}

export default function Employee(){
  const [user,setUser] = useState(null)
  const [goals,setGoals] = useState([])
  const [achQuarter,setAchQuarter] = useState('Q1')
  const [achValue,setAchValue] = useState('')
  const [achGoalId,setAchGoalId] = useState('')
  const [form,setForm] = useState({title:'',description:'',uom:'Numeric',target:'',weight:10})
  const [msg,setMsg] = useState('')

  const drafts = goals.filter(g=> g.status === 'draft' || g.status === 'returned')
  const submitted = goals.filter(g=> g.status === 'submitted' || g.status === 'approved' || g.status === 'locked')
  const totalWeight = drafts.reduce((sum, goal)=> sum + (goal.weight || 0), 0)

  useEffect(()=>{
    setUser(getUser())
    load()
  },[])

  async function load(){
    const u = getUser();
    if(!u) return
    const res = await fetch('/api/goals?owner_id=' + u.id)
    const data = await res.json()
    setGoals(data)
  }

  async function create(){
    const u = getUser();
    if(!u) { setMsg('Pick a user via Login'); return }
    // client-side checks: max goals and min weight
    const existingRes = await fetch('/api/goals?owner_id=' + u.id)
    const existing = await existingRes.json()
    const drafts = existing.filter(g=> g.status === 'draft' || g.status === 'returned')
    if(drafts.length >= 8) { setMsg('Cannot add more than 8 goals'); return }
    if(form.weight < 10){ setMsg('Minimum weight per goal is 10%'); return }
    const res = await fetch('/api/goals', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({owner_id:u.id,...form})})
    const j = await res.json()
    setMsg(j.message || 'OK')
    load()
  }

  async function addAchievement(goalId){
    const u = getUser(); if(!u) return setMsg('login first')
    const res = await fetch('/api/achievements', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({goal_id:goalId, quarter:achQuarter, actual_value:achValue, status:'Not Started', comment:''})})
    const j = await res.json(); setMsg(j.message + (j.progress_score? ' score:'+j.progress_score:'')); load()
  }

  async function submitAll(){
    const u = getUser();
    if(!u) { setMsg('login first'); return }
    const resExisting = await fetch('/api/goals?owner_id=' + u.id)
    const data = await resExisting.json()
    const drafts = data.filter(g=> g.status === 'draft' || g.status === 'returned')
    if(drafts.length === 0) return setMsg('no draft goals')
    if(drafts.length > 8) return setMsg('max 8 goals allowed')
    const total = drafts.reduce((s,g)=> s + (g.weight||0), 0)
    if(total !== 100) return setMsg('Total weight must equal 100 — current ' + total)
    for(const g of drafts) if(g.weight < 10) return setMsg('Each goal must have minimum 10% weight')
    const res = await fetch('/api/goals/submit', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({owner_id:u.id})})
    const j = await res.json(); setMsg(j.message); load()
  }

  return (
    <DashboardShell
      title="Your goals, progress, and quarterly updates in one view."
      subtitle="Employee workspace"
      actions={<Link className="btn secondary" href="/login">Switch profile</Link>}
      sidebar={
        <div className="stack">
          <div className="sidebar-card">
            <h3>Workspace</h3>
            <div className="nav">
              <NavLink href="/employee" active>Goal sheet <span className="hint">Draft & submit</span></NavLink>
              <NavLink href="/manager">Manager view <span className="hint">Review</span></NavLink>
              <NavLink href="/admin">Admin view <span className="hint">HR controls</span></NavLink>
            </div>
          </div>
          <div className="sidebar-card">
            <h3>Goal health</h3>
            <div className="stat-list">
              <div className="stat-row">
                <div className="label"><span>Draft weight</span><span>{totalWeight}% / 100%</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, totalWeight)}%`}} /></div>
              </div>
              <div className="stat-row">
                <div className="label"><span>Draft goals</span><span>{drafts.length} / 8</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, (drafts.length / 8) * 100)}%`}} /></div>
              </div>
              <div className="stat-row">
                <div className="label"><span>Submitted</span><span>{submitted.length}</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, (submitted.length / Math.max(goals.length,1)) * 100)}%`}} /></div>
              </div>
            </div>
          </div>
        </div>
      }
      rightRail={
        <div className="stack">
          <div className="rail-card">
            <h3>Quarterly check-in</h3>
            <p>Attach progress updates to any goal before the review cycle closes.</p>
            <label>Goal <select value={achGoalId} onChange={e=>setAchGoalId(e.target.value)}>
              <option value="">Select a goal</option>
              {goals.map(g=> <option key={g.id} value={g.id}>{g.title}</option>)}
            </select></label>
            <label>Quarter <select value={achQuarter} onChange={e=>setAchQuarter(e.target.value)}><option>Q1</option><option>Q2</option><option>Q3</option><option>Q4</option></select></label>
            <label>Actual value <input value={achValue} onChange={e=>setAchValue(e.target.value)} placeholder="92%" /></label>
            <button className="secondary" onClick={()=>achGoalId ? addAchievement(achGoalId) : setMsg('Select a goal first')}>Add update</button>
          </div>
          <div className="rail-card">
            <h3>Tips</h3>
            <div className="stack">
              <div className="pill">Keep goal weight total at 100%</div>
              <div className="pill">Use clear measurable targets</div>
              <div className="pill">Add check-ins before quarterly review</div>
            </div>
          </div>
          <div className="rail-card">
            <h3>Submission readiness</h3>
            <div className="stat-list">
              <div className="stat-row">
                <div className="label"><span>Weight balance</span><span>{totalWeight}%</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, totalWeight)}%`}} /></div>
              </div>
              <div className="stat-row">
                <div className="label"><span>Goals submitted</span><span>{submitted.length}</span></div>
                <div className="progress"><span style={{width: `${Math.min(100, (submitted.length / 8) * 100)}%`}} /></div>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <section className="section">
        <div className="section-title">
          <h2>Create a goal</h2>
          <span className="pill">Draft mode</span>
        </div>
        <div className="split">
          <div>
            <label>Title <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Increase customer retention" /></label>
            <label>UoM <select value={form.uom} onChange={e=>setForm({...form,uom:e.target.value})}><option>Numeric</option><option>%</option><option>Timeline</option><option>Zero</option></select></label>
            <label>Weight (%) <input type="number" value={form.weight} onChange={e=>setForm({...form,weight:parseInt(e.target.value||0)})} /></label>
          </div>
          <div>
            <label>Description <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Summarize the expected outcome and how success is measured." /></label>
            <label>Target <input value={form.target} onChange={e=>setForm({...form,target:e.target.value})} placeholder="95% retention by Q4" /></label>
          </div>
        </div>
        <div className="toolbar">
          <button onClick={create}>Add goal</button>
          <button className="secondary" onClick={submitAll}>Submit all for approval</button>
        </div>
        <div className="notice" style={{marginTop:12}}>{msg || 'Keep the total at 100% before submission.'}</div>
      </section>

      <section className="section">
        <div className="section-title">
          <h2>Your goals</h2>
          <span className="pill">{goals.length} records</span>
        </div>
        {goals.length === 0 ? (
          <div className="empty-state">
            <h3>No goals yet</h3>
            <p>Start with a couple of measurable goals, then make sure the total weight reaches 100% before submission.</p>
            <div className="actions">
              <button onClick={create}>Create first goal</button>
              <button className="secondary" onClick={submitAll}>Try submit flow</button>
            </div>
          </div>
        ) : (
        <div className="grid">
          {goals.map(g=> (
            <div key={g.id} className="card">
              <div className="card-head">
                <div>
                  <h3>{g.title}</h3>
                  <div className="muted">{g.description}</div>
                </div>
                <span className="pill">{g.status}</span>
              </div>
              <div className="split" style={{marginTop:12}}>
                <div><b>UoM</b><div className="muted">{g.uom}</div></div>
                <div><b>Weight</b><div className="muted">{g.weight}%</div></div>
                <div><b>Target</b><div className="muted">{g.target}</div></div>
              </div>
              <div className="stat-row" style={{marginTop:14}}>
                <div className="label"><span>Progress</span><span>{g.status === 'approved' || g.status === 'locked' ? 'Locked' : 'Draft'}</span></div>
                <div className="progress"><span style={{width: g.status === 'locked' ? '100%' : '35%'}} /></div>
              </div>
              <button className="secondary" onClick={()=>addAchievement(g.id)}>Add achievement</button>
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
  if(user.role !== 'employee') return { redirect: { destination: `/${user.role}`, permanent: false } }
  return { props: {} }
}
