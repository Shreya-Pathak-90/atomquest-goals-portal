const db = require('../../../lib/db')

export default async function handler(req,res){
  await db.read()
  if(req.method !== 'POST') return res.status(405).json({error:'method'})
  const body = req.body || JSON.parse(req.body)
  // verify admin
  // require authenticated admin token
  const auth = require('../../../lib/auth')
  const authUser = await auth.getUserFromReq(req, db)
  if(!authUser) return res.status(401).json({message:'unauthenticated'})
  if(authUser.role !== 'admin') return res.status(403).json({message:'only admin can unlock goals'})
  const goal = db.data.goals.find(g=>g.id === body.goal_id)
  if(!goal) return res.json({message:'goal not found'})
  goal.locked = 0
  db.data.lastIds.audit_logs = (db.data.lastIds.audit_logs||0) + 1
  db.data.audit_logs.push({id: db.data.lastIds.audit_logs, goal_id: goal.id, changed_by: authUser.id, change: 'Unlocked by admin', ts: new Date().toISOString()})
  await db.write()
  return res.json({message:'unlocked'})
}
