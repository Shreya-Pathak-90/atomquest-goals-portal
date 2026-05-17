const db = require('../../../lib/db')

export default async function handler(req,res){
  await db.read()
  if(req.method === 'GET'){
    return res.json(db.data.cycles || {})
  }
  if(req.method === 'POST'){
    const body = req.body || JSON.parse(req.body)
    const auth = require('../../../lib/auth')
    const authUser = await auth.getUserFromReq(req, db)
    if(!authUser) return res.status(401).json({message:'unauthenticated'})
    if(authUser.role !== 'admin') return res.status(403).json({message:'only admin can update cycles'})
    const payload = Object.assign({}, body)
    delete payload.admin_id
    db.data.cycles = Object.assign(db.data.cycles || {}, payload)
    await db.write()
    return res.json({message:'cycles updated'})
  }
  return res.status(405).json({error:'method'})
}
