const jwt = require('jsonwebtoken')
const SECRET = process.env.AQ_SECRET || 'dev-atomquest-secret'

function signToken(user){
  return jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '8h' })
}

function verifyToken(token){
  try{
    if(!token) return null
    if(token.startsWith('Bearer ')) token = token.slice(7)
    return jwt.verify(token, SECRET)
  }catch(e){ return null }
}

async function getUserFromReq(req, db){
  const auth = req.headers && (req.headers.authorization || req.headers.Authorization)
  // Try Authorization header first, then fallback to http-only cookie `aq_token`
  let token = auth
  if(!token){
    const cookieHeader = req.headers && (req.headers.cookie || req.headers.Cookie) || ''
    const m = cookieHeader.match(/(?:^|; )aq_token=([^;]+)/)
    if(m) token = m[1]
  }
  const payload = verifyToken(token)
  if(!payload) return null
  await db.read()
  const user = db.data.users.find(u=>u.id === payload.id)
  return user || null
}

module.exports = { signToken, verifyToken, getUserFromReq }
