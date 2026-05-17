const db = require('../../../lib/db')

function toCsv(rows){
  if(!rows || rows.length===0) return ''
  const keys = Object.keys(rows[0])
  const lines = [keys.join(',')]
  for(const r of rows){
    lines.push(keys.map(k=> '"'+String(r[k] ?? '')+'"').join(','))
  }
  return lines.join('\n')
}

export default async function handler(req,res){
  await db.read()
  const auth = require('../../../lib/auth')
  const authUser = await auth.getUserFromReq(req, db)
  if(!authUser) return res.status(401).json({message:'unauthenticated'})
  if(authUser.role !== 'admin') return res.status(403).json({message:'only admin can export achievements'})
  const rows = []
  for(const a of db.data.achievements){
    const goal = db.data.goals.find(g=>g.id === a.goal_id)
    const user = db.data.users.find(u=>u.id === goal.owner_id)
    rows.push({employee: user? user.name : '', manager_id: user? user.manager_id : '', goal_title: goal? goal.title:'', planned: goal? goal.target_value:'', actual: a.actual_value, quarter: a.quarter, score: a.progress_score})
  }
  const csv = toCsv(rows)
  res.setHeader('content-type','text/csv')
  res.setHeader('content-disposition','attachment; filename="achievements.csv"')
  res.end(csv)
}
