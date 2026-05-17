const path = require('path')
const fs = require('fs')
const db = require('../lib/db')

async function init(){
  await db.read()
  db.data ||= { users: [], goals: [], achievements: [], audit_logs: [], lastIds: {users:0,goals:0,achievements:0,audit_logs:0} }
  if(db.data.users.length === 0){
    function idFor(key){ db.data.lastIds[key] = (db.data.lastIds[key]||0) + 1; return db.data.lastIds[key] }
    db.data.users.push({id:idFor('users'), email:'alice.employee@example.com', name:'Alice Employee', role:'employee', manager_id:2})
    db.data.users.push({id:idFor('users'), email:'bob.manager@example.com', name:'Bob Manager', role:'manager', manager_id:3})
    db.data.users.push({id:idFor('users'), email:'carol.hr@example.com', name:'Carol Admin', role:'admin', manager_id:null})
  }
  // seed cycles if missing
  db.data.cycles ||= {
    phase1: { start: '2026-05-01', end: '2026-05-31' },
    Q1: { start: '2026-07-01', end: '2026-07-31' },
    Q2: { start: '2026-10-01', end: '2026-10-31' },
    Q3: { start: '2027-01-01', end: '2027-01-31' },
    Q4: { start: '2027-03-01', end: '2027-04-30' }
  }
  await db.write()
  console.log('DB initialized at', path.resolve(process.cwd(),'data','db.json'))
}

init()
