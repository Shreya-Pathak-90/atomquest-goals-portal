const db = require('../../../lib/db')

export default async function handler(req,res){
  await db.read()
  const manager_id = parseInt(req.query.manager_id)
  const auth = require('../../../lib/auth')
  const authUser = await auth.getUserFromReq(req, db)
  if(!authUser) return res.status(401).json({message:'unauthenticated'})
  if(authUser.role !== 'manager' || authUser.id !== manager_id) return res.status(403).json({message:'only the manager may view their team achievements'})
  // find employees under manager
  const employees = db.data.users.filter(u=>u.manager_id === manager_id).map(u=>u.id)
  const rows = db.data.achievements.filter(a=> employees.includes(db.data.goals.find(g=>g.id===a.goal_id)?.owner_id)).map(a=>{
    const goal = db.data.goals.find(g=>g.id===a.goal_id)
    const user = db.data.users.find(u=>u.id===goal.owner_id)
    return { ...a, goal_title: goal?.title, employee: user?.name }
  })
  res.json(rows)
}
