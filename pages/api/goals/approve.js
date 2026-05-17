const db = require('../../../lib/db')

export default async function handler(req,res){
  await db.read()
  if(req.method !== 'POST') return res.status(405).json({error:'method'})
  const body = req.body || JSON.parse(req.body)
  const goal = db.data.goals.find(g=>g.id === body.goal_id)
  if(!goal) return res.json({message:'goal not found'})
  // authenticated user must be manager
  const auth = require('../../../lib/auth')
  const authUser = await auth.getUserFromReq(req, db)
  if(!authUser) return res.status(401).json({message:'unauthenticated'})
  if(authUser.role !== 'manager') return res.status(403).json({message:'only managers can approve/return goals'})
  // verify the manager is the direct manager of the goal owner
  const owner = db.data.users.find(u=>u.id === goal.owner_id)
  if(!owner || owner.manager_id !== authUser.id) return res.status(403).json({message:'manager not authorized for this employee'})

  if(body.action === 'return'){
    goal.status = 'returned'
    db.data.lastIds.audit_logs = (db.data.lastIds.audit_logs||0) + 1
    db.data.audit_logs.push({id: db.data.lastIds.audit_logs, goal_id: body.goal_id, changed_by: authUser.id, change: 'Returned for rework', ts: new Date().toISOString()})
    await db.write()
    return res.json({message:'returned'})
  }
  if(body.edited && body.edited.weight) goal.weight = body.edited.weight
  goal.status = 'approved'; goal.locked = 1
  db.data.lastIds.audit_logs = (db.data.lastIds.audit_logs||0) + 1
  db.data.audit_logs.push({id: db.data.lastIds.audit_logs, goal_id: body.goal_id, changed_by: authUser.id, change: 'Approved by manager', ts: new Date().toISOString()})
  await db.write()
  return res.json({message:'approved and locked'})
}
