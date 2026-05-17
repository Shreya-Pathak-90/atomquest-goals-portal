import {useRouter} from 'next/router'
import {useState,useEffect} from 'react'
import Link from 'next/link'

const USERS = [
  {id:1,name:'Alice Employee',email:'alice.employee@example.com',role:'employee'},
  {id:2,name:'Bob Manager',email:'bob.manager@example.com',role:'manager'},
  {id:3,name:'Carol Admin',email:'carol.hr@example.com',role:'admin'}
]

function workspaceForRole(role){
  if(role === 'employee') return '/employee'
  if(role === 'manager') return '/manager'
  if(role === 'admin') return '/admin'
  return '/'
}

export default function Login(){
  const [user,setUser] = useState(null)
  const router = useRouter()
  useEffect(()=>{
    const saved = localStorage.getItem('aq_user')
    if(saved) setUser(JSON.parse(saved))
  },[])

  async function pick(u){
    // request token from server for this demo user
    const res = await fetch('/api/auth/login', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({id:u.id})})
    const j = await res.json()
    if(j.user){
      // server set HTTP-only cookie; store user locally for UI only
      localStorage.setItem('aq_user', JSON.stringify(j.user))
      router.push(workspaceForRole(j.user.role))
    }else{
      alert('login failed')
    }
  }

  return (
    <div className="page">
      <section className="hero">
        <div className="page-kicker">Demo access</div>
        <h1>Switch roles instantly and demo the exact judge path you want.</h1>
        <p>
          Use the employee, manager, or admin profile to explore the workflow without creating an account.
        </p>
      </section>

      <div className="grid grid-2">
        <div className="card">
          <div className="section-title"><h3>Choose a role</h3><span className="pill">No password needed</span></div>
          <div className="stack">
            {USERS.map(u=> (
              <div key={u.id} className="card" style={{background:'rgba(255,255,255,0.04)'}}>
                <div className="card-head">
                  <div>
                    <b>{u.name}</b>
                    <div className="muted">{u.email}</div>
                  </div>
                  <span className="pill">{u.role}</span>
                </div>
                <button onClick={()=>pick(u)}>Use this profile</button>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3>Current session</h3>
          <p>Selected user appears here so you can verify the active role quickly.</p>
          <div className="notice">
            {user ? (
              <>
                <b>{user.name}</b> <span className="pill" style={{marginLeft:8}}>{user.role}</span>
              </>
            ) : 'No user selected yet'}
          </div>
          <div className="stack" style={{marginTop:16}}>
            <Link className="btn secondary" href="/">Back to overview</Link>
            <button className="secondary" onClick={()=>{ localStorage.removeItem('aq_user'); setUser(null) }}>Clear local session</button>
            <Link className="btn ghost" href={workspaceForRole(user?.role)}>Open my workspace</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
