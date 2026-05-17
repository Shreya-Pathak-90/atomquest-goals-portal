const fs = require('fs')
const path = require('path')
const DB_PATH = path.resolve(process.cwd(), 'data', 'db.json')
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })

const defaultData = { users: [], goals: [], achievements: [], audit_logs: [], lastIds: {users:0,goals:0,achievements:0,audit_logs:0}, cycles: {
	phase1: { start: '2026-05-01', end: '2026-05-31' },
	Q1: { start: '2026-07-01', end: '2026-07-31' },
	Q2: { start: '2026-10-01', end: '2026-10-31' },
	Q3: { start: '2027-01-01', end: '2027-01-31' },
	Q4: { start: '2027-03-01', end: '2027-04-30' }
} }

const db = {
	data: null,
	async read(){
		try{
			const raw = await fs.promises.readFile(DB_PATH, 'utf8')
			this.data = JSON.parse(raw)
		}catch(e){
			this.data = JSON.parse(JSON.stringify(defaultData))
			await this.write()
		}
	},
	async write(){
		await fs.promises.writeFile(DB_PATH, JSON.stringify(this.data, null, 2), 'utf8')
	}
}

module.exports = db
