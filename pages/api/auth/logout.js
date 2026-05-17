export default async function handler(req,res){
  // Clear the auth cookie
  res.setHeader('Set-Cookie', 'aq_token=deleted; HttpOnly; Path=/; Max-Age=0; SameSite=Lax')
  return res.json({message:'logged out'})
}
