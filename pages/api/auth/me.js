const db = require('../../../lib/db')
const { getUserFromReq } = require('../../../lib/auth')

export default async function handler(req,res){
  const user = await getUserFromReq(req, db)
  if(!user) return res.status(401).json({ user: null })
  return res.json({ user: { id: user.id, name: user.name, role: user.role } })
}
