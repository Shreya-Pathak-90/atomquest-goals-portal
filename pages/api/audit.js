const db = require('../../lib/db')

export default async function handler(req,res){
  await db.read()
  if(req.method === 'GET'){
    const auth = require('../../lib/auth')
    const authUser = await auth.getUserFromReq(req, db)
    if(!authUser) return res.status(401).json({message:'unauthenticated'})
    if(authUser.role !== 'admin') return res.status(403).json({message:'only admin can view audit logs'})
    return res.json(db.data.audit_logs || [])
  }
  return res.status(405).json({error:'method'})
}
