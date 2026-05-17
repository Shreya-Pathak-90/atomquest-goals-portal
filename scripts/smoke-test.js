const base = 'http://localhost:3000'

async function login(id) {
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id }),
  })
  const cookie = res.headers.get('set-cookie') || ''
  const token = cookie.split(';')[0]
  const user = await res.json()
  return { cookie: token, user: user.user }
}

async function api(path, method, cookie, body) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  try { return JSON.parse(text) } catch { return text }
}

async function main() {
  const emp = await login(1)
  const empMe = await api('/api/auth/me', 'GET', emp.cookie)
  const created = await api('/api/goals', 'POST', emp.cookie, {
    owner_id: 1,
    title: 'Smoke API Goal',
    description: 'End-to-end smoke test',
    uom: 'Numeric',
    target: '100',
    weight: 100,
  })
  const submitted = await api('/api/goals/submit', 'POST', emp.cookie, { owner_id: 1 })
  const empGoals = await api('/api/goals?owner_id=1', 'GET', emp.cookie)

  const mgr = await login(2)
  const mgrMe = await api('/api/auth/me', 'GET', mgr.cookie)
  const subs = await api('/api/goals/submissions?manager_id=2', 'GET', mgr.cookie)
  const target = (Array.isArray(subs) ? subs : []).find(g => g.title === 'Smoke API Goal') || subs[0]
  const approved = target
    ? await api('/api/goals/approve', 'POST', mgr.cookie, { goal_id: target.id, action: 'approve', edited: { weight: 100 } })
    : { message: 'no submission found' }
  const achList = await api('/api/achievements/list?manager_id=2', 'GET', mgr.cookie)

  const admin = await login(3)
  const adminMe = await api('/api/auth/me', 'GET', admin.cookie)
  const audit = await api('/api/audit', 'GET', admin.cookie)
  const csv = await fetch(`${base}/api/export/achievements`, { headers: { cookie: admin.cookie } }).then(r => r.text())

  console.log(JSON.stringify({
    employee: empMe,
    created,
    submitted,
    employeeGoalCount: Array.isArray(empGoals) ? empGoals.length : null,
    manager: mgrMe,
    submissionsCount: Array.isArray(subs) ? subs.length : null,
    approved,
    achievementsCount: Array.isArray(achList) ? achList.length : null,
    admin: adminMe,
    auditCount: Array.isArray(audit) ? audit.length : null,
    csvHeader: csv.split('\n')[0],
  }, null, 2))
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
