const db = require('../../lib/db')

export default async function handler(req,res){
  await db.read()
  db.data ||= { users: [], goals: [], achievements: [], audit_logs: [], lastIds: {users:0,goals:0,achievements:0,audit_logs:0} }
  if(db.data.users.length === 0){
    function idFor(key){ db.data.lastIds[key] = (db.data.lastIds[key]||0) + 1; return db.data.lastIds[key] }
    db.data.users.push({id:idFor('users'), email:'alice.employee@example.com', name:'Alice Employee', role:'employee', manager_id:2})
    db.data.users.push({id:idFor('users'), email:'bob.manager@example.com', name:'Bob Manager', role:'manager', manager_id:3})
    db.data.users.push({id:idFor('users'), email:'carol.hr@example.com', name:'Carol Admin', role:'admin', manager_id:null})
    await db.write()
  }
  res.json({message:'initialized'})
}
