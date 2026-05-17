const db = require('../../lib/db')

function json(res,obj){ res.setHeader('content-type','application/json'); res.end(JSON.stringify(obj)) }

export default async function handler(req,res){
  await db.read()
  const { method, query } = req

  if(method === 'GET'){
    const owner_id = query.owner_id && parseInt(query.owner_id)
    if(query.submissions && query.manager_id){
      const managerId = parseInt(query.manager_id)
      const users = db.data.users.filter(u=>u.manager_id === managerId).map(u=>u.id)
      const rows = db.data.goals.filter(g=>g.status==='submitted' && users.includes(g.owner_id)).map(g=>({...g, owner_name: db.data.users.find(u=>u.id===g.owner_id)?.name}))
      return json(res, rows)
    }

    if(owner_id){
      const rows = db.data.goals.filter(g=>g.owner_id === owner_id).map(g=>({...g, owner_name: db.data.users.find(u=>u.id===g.owner_id)?.name}))
      return json(res, rows)
    }
    return json(res, {error:'owner_id required'})
  }

  if(method === 'POST'){
    if(req.url.includes('/shared')){
      const body = req.body || JSON.parse(req.body)
      const recipients = (body.recipients||'').split(',').map(s=>parseInt(s.trim())).filter(Boolean)
      db.data.lastIds.goals = (db.data.lastIds.goals||0) + 1
      const masterId = db.data.lastIds.goals
      db.data.goals.push({id: masterId, owner_id: null, title: body.title, description: body.description, uom: body.uom, target_value: body.target, weight: body.weight, status:'approved', is_shared:1, shared_master_id:null, locked:1})
      for(const r of recipients){ db.data.lastIds.goals++; const gid = db.data.lastIds.goals; db.data.goals.push({id: gid, owner_id:r, title: body.title, description: body.description, uom: body.uom, target_value: body.target, weight: body.weight, status:'approved', is_shared:1, shared_master_id:masterId, locked:1}) }
      await db.write()
      return json(res, {message:'Shared goal pushed to recipients'})
    }

    // create single goal
    const body = req.body || JSON.parse(req.body)
    db.data.lastIds.goals = (db.data.lastIds.goals||0) + 1
    const id = db.data.lastIds.goals
    db.data.goals.push({id, owner_id: body.owner_id, title: body.title, description: body.description, uom: body.uom, target_value: body.target, weight: body.weight, status:'draft', is_shared:0, shared_master_id:null, locked:0})
    await db.write()
    return json(res, {message:'created', id})
  }

  if(method === 'PUT'){
    return json(res, {error:'not implemented'})
  }

  if(method === 'POST' && req.url.includes('/submit')){
    const body = req.body || JSON.parse(req.body)
    const owner_id = body.owner_id
    const goals = db.data.goals.filter(g=>g.owner_id === owner_id && (g.status === 'draft' || g.status === 'returned'))
    if(goals.length === 0) return json(res, {message:'no draft goals'})

    if(goals.length > 8) return json(res, {message:'max 8 goals allowed'})
    const total = goals.reduce((s,g)=>s+ (g.weight||0),0)
    if(total !== 100) return json(res, {message:'total weight must equal 100 — current ' + total})
    for(const g of goals){ if(g.weight < 10) return json(res, {message:'each goal must have minimum 10% weight'}) }

    for(const g of goals) g.status = 'submitted'
    await db.write()
    return json(res, {message:'submitted for approval'})
  }

  // approval endpoint
  if(method === 'POST' && req.url.includes('/approve')){
    const body = req.body || JSON.parse(req.body)
    const goal = db.data.goals.find(g=>g.id === body.goal_id)
    if(!goal) return json(res, {message:'goal not found'})
    if(body.action === 'return'){
      goal.status = 'returned'
      db.data.lastIds.audit_logs = (db.data.lastIds.audit_logs||0) + 1
      db.data.audit_logs.push({id: db.data.lastIds.audit_logs, goal_id: body.goal_id, changed_by: body.manager_id, change: 'Returned for rework', ts: new Date().toISOString()})
      await db.write()
      return json(res, {message:'returned'})
    }
    if(body.edited && body.edited.weight) goal.weight = body.edited.weight
    goal.status = 'approved'; goal.locked = 1
    db.data.lastIds.audit_logs = (db.data.lastIds.audit_logs||0) + 1
    db.data.audit_logs.push({id: db.data.lastIds.audit_logs, goal_id: body.goal_id, changed_by: body.manager_id, change: 'Approved by manager', ts: new Date().toISOString()})
    await db.write()
    return json(res, {message:'approved and locked'})
  }

  res.statusCode = 400; json(res, {error:'invalid request'})
}
