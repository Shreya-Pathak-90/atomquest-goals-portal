const db = require('../../../lib/db')
const { signToken } = require('../../../lib/auth')

export default async function handler(req,res){
  if(req.method !== 'POST') return res.status(405).json({error:'method'})
  const body = req.body || JSON.parse(req.body)
  await db.read()
  const user = db.data.users.find(u=>u.id === body.id || u.email === body.email)
  if(!user) return res.status(404).json({message:'user not found'})
  const token = signToken(user)
  // Set HTTP-only cookie for the session
  const maxAge = 8 * 3600 // 8 hours
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  res.setHeader('Set-Cookie', `aq_token=${token}; HttpOnly; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`)
  return res.json({user: {id: user.id, name: user.name, role: user.role}})
}
