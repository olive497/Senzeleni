const express = require('express');
const cors = require('cors');
const db = require('./db');
const { hashId } = require('./hash');
const crypto = require('crypto');
const { verifyPassword, signToken, requireAnalyst } = require('./auth');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', project: 'Senzeleni', team: 'Halo' });
});

app.post('/api/voter/check', (req, res) => {
  const { id, terminalProvince } = req.body;

  if (!id || !terminalProvince) {
    return res.status(400).json({ eligible: false, reason: 'ID and terminal province are required' });
  }

  const idHash = hashId(id);

  const voter = db
    .prepare('SELECT province FROM registered_voters WHERE id_hash = ?')
    .get(idHash);

  if (!voter) {
    return res.status(404).json({ eligible: false, reason: 'ID is not registered' });
  }

  if (voter.province !== terminalProvince) {
    return res.status(403).json({
      eligible: false,
      reason: `Registered in ${voter.province}, but this terminal is in ${terminalProvince}`,
    });
  }

  const alreadyVoted = db
    .prepare('SELECT 1 FROM voted_flags WHERE id_hash = ?')
    .get(idHash);

  if (alreadyVoted) {
    return res.status(409).json({ eligible: false, reason: 'This voter has already voted' });
  }

  res.json({ eligible: true, province: voter.province });
});

const PARTIES = ['Red', 'Blue', 'Gold', 'Green'];

app.post('/api/vote', (req, res) => {
  const { id, terminalProvince, party } = req.body;

  if (!id || !terminalProvince || !PARTIES.includes(party)) {
    return res.status(400).json({ success: false, reason: 'ID, terminal province and a valid party are required' });
  }

  const idHash = hashId(id);

  const voter = db
    .prepare('SELECT province FROM registered_voters WHERE id_hash = ?')
    .get(idHash);

  if (!voter) {
    return res.status(404).json({ success: false, reason: 'ID is not registered' });
  }

  if (voter.province !== terminalProvince) {
    return res.status(403).json({ success: false, reason: 'Voter is registered in a different province' });
  }

  const castVote = db.transaction(() => {
    db.prepare('INSERT INTO voted_flags (id_hash) VALUES (?)').run(idHash);
    db.prepare('INSERT INTO votes (vote_id, province, party) VALUES (?, ?, ?)')
      .run(crypto.randomUUID(), voter.province, party);
  });

  try {
    castVote();
    res.json({ success: true });
  } catch (err) {
    if (String(err.code).startsWith('SQLITE_CONSTRAINT')) {
      return res.status(409).json({ success: false, reason: 'This voter has already voted' });
    }
    res.status(500).json({ success: false, reason: 'Could not record vote' });
  }
});

const PROVINCES = ['Ballotia', 'Liberia', 'Votara', 'Franchisia'];

function rank(counts) {
  return PARTIES.map((party) => ({ party, votes: counts[party] || 0 })).sort(
    (a, b) => b.votes - a.votes
  );
}

app.post('/api/analyst/login', (req, res) => {
  const { analystId, password } = req.body;

  if (!/^\d{8}$/.test(String(analystId || '')) || !password) {
    return res.status(400).json({ success: false, reason: 'An 8-digit analyst ID and password are required' });
  }

  const analyst = db
    .prepare('SELECT password_hash FROM analysts WHERE analyst_id = ?')
    .get(String(analystId));

  if (!analyst || !verifyPassword(password, analyst.password_hash)) {
    return res.status(401).json({ success: false, reason: 'Invalid analyst ID or password' });
  }

  res.json({ success: true, token: signToken(String(analystId)) });
});

app.get('/api/analyst/results', requireAnalyst, (req, res) => {
  const registered = db
    .prepare('SELECT province, COUNT(*) AS n FROM registered_voters GROUP BY province')
    .all();
  const voteRows = db
    .prepare('SELECT province, party, COUNT(*) AS n FROM votes GROUP BY province, party')
    .all();

  const result = { provinces: {}, overall: null };
  const overallCounts = {};
  let overallRegistered = 0;
  let overallVotes = 0;

  for (const province of PROVINCES) {
    const reg = registered.find((r) => r.province === province);
    const counts = {};
    let total = 0;

    for (const row of voteRows.filter((r) => r.province === province)) {
      counts[row.party] = row.n;
      total += row.n;
      overallCounts[row.party] = (overallCounts[row.party] || 0) + row.n;
    }

    const registeredCount = reg ? reg.n : 0;
    overallRegistered += registeredCount;
    overallVotes += total;

    result.provinces[province] = {
      registered: registeredCount,
      totalVotes: total,
      ranking: rank( counts),
    };
  }

  result.overall = {
    registered: overallRegistered,
    totalVotes: overallVotes,
    ranking: rank(overallCounts),
  };

  res.json(result);
});

app.listen(3001, () => {
  console.log('Senzeleni server running on http://localhost:3001');
});