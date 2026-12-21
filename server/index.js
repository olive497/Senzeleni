const express = require('express');
const cors = require('cors');
require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', project: 'Senzeleni', team: 'Halo' });
});

app.listen(3001, () => {
  console.log('Senzeleni server running on http://localhost:3001');
});