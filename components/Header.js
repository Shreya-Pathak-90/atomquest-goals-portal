import Link from 'next/link'
import {useEffect, useState} from 'react'
import {useRouter} from 'next/router'

export default function Header(){
  const [user,setUser] = useState(null)
  const router = useRouter()
  useEffect(()=>{
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if(data?.user){
          setUser(data.user)
          localStorage.setItem('aq_user', JSON.stringify(data.user))
        }else{
          setUser(null)
          localStorage.removeItem('aq_user')
        }
      })
      .catch(()=>{})
  },[])
  function logout(){
    // Call server to clear HTTP-only cookie, then clear local UI state
    fetch('/api/auth/logout', {method:'POST'}).finally(()=>{
      localStorage.removeItem('aq_user')
      router.push('/login')
    })
  }
  function workspaceForRole(role){
    if(role === 'employee') return '/employee'
    if(role === 'manager') return '/manager'
    if(role === 'admin') return '/admin'
    return '/'
  }
  function allowedLinks(role){
    const base = [{href:'/', label:'Overview'}]
    if(role === 'employee') return [...base, {href:'/employee', label:'Employee'}]
    if(role === 'manager') return [...base, {href:'/manager', label:'Manager'}]
    if(role === 'admin') return [...base, {href:'/admin', label:'Admin'}]
    return [...base, {href:'/employee', label:'Employee'}, {href:'/manager', label:'Manager'}, {href:'/admin', label:'Admin'}]
  }
  const current = router.pathname
  return (
    <header className="topbar">
      <div className="brand">
        <Link href="/"><strong>AtomQuest</strong></Link>
        <small>Goals portal for employees, managers, and HR</small>
      </div>
      <nav className="nav" aria-label="Primary">
        {allowedLinks(user?.role).map(link => (
          <Link key={link.href} className={current === link.href ? 'active' : ''} href={link.href}>{link.label}</Link>
        ))}
      </nav>
      <div className="profile-chip">
        <div className="avatar">{user?.name ? user.name.charAt(0) : 'A'}</div>
        <div>
          {user ? (
            <>
              <div><b>{user.name}</b></div>
              <small className="muted">{user.role}</small>
            </>
          ) : (
            <div><Link href="/login">Login</Link></div>
          )}
        </div>
          {user && <Link className="btn secondary" href={workspaceForRole(user.role)}>Workspace</Link>}
          {user && <button className="secondary" onClick={logout}>Logout</button>}
      </div>
    </header>
  )
}
