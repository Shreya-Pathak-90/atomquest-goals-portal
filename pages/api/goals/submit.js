const db = require('../../../lib/db')

export default async function handler(req,res){
  await db.read()
  if(req.method !== 'POST') return res.status(405).json({error:'method'})
  const body = req.body || JSON.parse(req.body)
  const owner_id = body.owner_id
  // authenticated user must match owner
  const authUser = await require('../../../lib/auth').getUserFromReq(req, db)
  if(!authUser) return res.status(401).json({message:'unauthenticated'})
  if(authUser.role !== 'employee' || authUser.id !== owner_id) return res.status(403).json({message:'only the owning employee may submit their goals'})
  const goals = db.data.goals.filter(g=>g.owner_id === owner_id && (g.status === 'draft' || g.status === 'returned'))
  if(goals.length === 0) return res.json({message:'no draft goals'})
  // verify owner exists and is employee
  const ownerUser = db.data.users.find(u=>u.id === owner_id)
  if(!ownerUser || ownerUser.role !== 'employee') return res.status(403).json({message:'only employees can submit goals'})
  if(goals.length > 8) return res.json({message:'max 8 goals allowed'})
  const total = goals.reduce((s,g)=>s+ (g.weight||0),0)
  if(total !== 100) return res.json({message:'total weight must equal 100 — current ' + total})
  for(const g of goals) if(g.weight < 10) return res.json({message:'each goal must have minimum 10% weight'})
  // enforce Phase 1 window
  const now = new Date()
  const p = db.data.cycles && db.data.cycles.phase1
  if(p){
    const start = new Date(p.start + 'T00:00:00')
    const end = new Date(p.end + 'T23:59:59')
    if(!(now >= start && now <= end)) return res.json({message:'goal submission window is closed'})
  }
  for(const g of goals) g.status = 'submitted'
  await db.write()
  return res.json({message:'submitted for approval'})
}
