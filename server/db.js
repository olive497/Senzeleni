const Database = require('better-sqlite3');

const db = new Database('senzeleni.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS registered_voters (
    id_hash TEXT PRIMARY KEY,
    province TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS voted_flags (
    id_hash TEXT PRIMARY KEY
  );

  CREATE TABLE IF NOT EXISTS votes (
    vote_id TEXT PRIMARY KEY,
    province TEXT NOT NULL,
    party TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS analysts (
    analyst_id TEXT PRIMARY KEY,
    password_hash TEXT NOT NULL
  );
`);

module.exports = db;