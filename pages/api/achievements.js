const db = require('../../lib/db')
const { computeScore } = require('../../lib/score')

function json(res,obj){ res.setHeader('content-type','application/json'); res.end(JSON.stringify(obj)) }

export default async function handler(req,res){
  await db.read()
  const { method } = req
  if(method === 'POST'){
    const body = req.body || JSON.parse(req.body)
    const goal = db.data.goals.find(g=>g.id === body.goal_id)
    if(!goal) return json(res, {message:'goal not found'})
    // only owner or manager can post achievement on behalf of owner
    const auth = require('../../lib/auth')
    const authUser = await auth.getUserFromReq(req, db)
    if(!authUser) return json(res, {message:'unauthenticated'})
    const owner = db.data.users.find(u=>u.id === goal.owner_id)
    const isOwner = authUser.id === owner.id
    const isManager = authUser.role === 'manager' && owner.manager_id === authUser.id
    if(!isOwner && !isManager && authUser.role !== 'admin') return json(res, {message:'not authorized to post achievement for this goal'})
    // enforce quarter window
    const quarter = body.quarter
    const qcfg = db.data.cycles && db.data.cycles[quarter]
    if(qcfg){
      const now = new Date()
      const start = new Date(qcfg.start + 'T00:00:00')
      const end = new Date(qcfg.end + 'T23:59:59')
      if(!(now >= start && now <= end)) return json(res, {message:'achievement capture window for ' + quarter + ' is closed'})
    }
    db.data.lastIds.achievements = (db.data.lastIds.achievements||0) + 1
    const ach = {id: db.data.lastIds.achievements, goal_id: body.goal_id, quarter: body.quarter, actual_value: body.actual_value, status: body.status, comment: body.comment}
    ach.progress_score = computeScore(goal, ach)
    db.data.achievements.push(ach)
    await db.write()
    return json(res, {message:'recorded', progress_score: ach.progress_score})
  }

  if(method === 'PUT'){
    // manager can add check-in comment and status; body must include achievement id
    const body = req.body || JSON.parse(req.body)
    const a = db.data.achievements.find(x=>x.id === body.id)
    if(!a) return json(res, {message:'achievement not found'})
    if(body.comment) a.comment = body.comment
    if(body.status) a.status = body.status
    if(body.actual_value) {
      a.actual_value = body.actual_value
      // recompute score
      const goal = db.data.goals.find(g=>g.id === a.goal_id)
      a.progress_score = computeScore(goal, a)
    }
    await db.write()
    return json(res, {message:'updated', achievement: a})
  }

  return json(res, {error:'method not supported'})
}
