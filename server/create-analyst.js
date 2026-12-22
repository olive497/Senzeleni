const db = require('./db');
const { hashPassword } = require('./auth');

const [id, password] = process.argv.slice(2);

if (!/^\d{8}$/.test(id || '') || !password) {
  console.log('Usage: node create-analyst.js 12345678 yourpassword');
  process.exit(1);
}

db.prepare('INSERT OR REPLACE INTO analysts (analyst_id, password_hash) VALUES (?, ?)')
  .run(id, hashPassword(password));

console.log('Analyst created:', id);