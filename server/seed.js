const fs = require('fs');
const db = require('./db');
const { hashId } = require('./hash');

const text = fs.readFileSync('./data/voters.csv', 'utf8').replace(/^\uFEFF/, '');
const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
const rows = lines.slice(1);

const insert = db.prepare(
  'INSERT OR REPLACE INTO registered_voters (id_hash, province) VALUES (?, ?)'
);

for (const line of rows) {
  const [id, province] = line.split(/[\t,;]/);
  insert.run(hashId(id), province.trim());
}

const count = db.prepare('SELECT COUNT(*) AS n FROM registered_voters').get();
console.log('Voters in database:', count.n);
