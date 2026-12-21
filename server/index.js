const express = require('express');
const cors = require('cors');
const db = require('./db');
const { hashId } = require('./hash');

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

app.listen(3001, () => {
  console.log('Senzeleni server running on http://localhost:3001');
});