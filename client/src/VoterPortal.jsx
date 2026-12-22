import { useState } from 'react';

const API = 'http://localhost:3001';
const PROVINCES = ['Ballotia', 'Liberia', 'Votara', 'Franchisia'];
const PARTIES = [
  { name: 'Red', color: '#d62839' },
  { name: 'Blue', color: '#1d4ed8' },
  { name: 'Gold', color: '#d4a017' },
  { name: 'Green', color: '#2e9e4f' },
];

async function post(path, body) {
  try {
    const res = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return await res.json();
  } catch (err) {
    return { reason: 'Cannot reach server' };
  }
}

function speak(text) {
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

export default function VoterPortal() {
  const [terminalProvince, setTerminalProvince] = useState(PROVINCES[0]);
  const [step, setStep] = useState('id');
  const [id, setId] = useState('');
  const [voterProvince, setVoterProvince] = useState('');
  const [error, setError] = useState('');

  async function checkId() {
    setError('');
    const data = await post('/api/voter/check', { id, terminalProvince });
    if (data.eligible) {
      setVoterProvince(data.province);
      setStep('vote');
    } else {
      setError(data.reason || 'Something went wrong');
    }
  }

  async function castVote(party) {
    setError('');
    const data = await post('/api/vote', { id, terminalProvince, party });
    if (data.success) {
      setStep('done');
    } else {
      setError(data.reason || 'Something went wrong');
    }
  }

  function nextVoter() {
    setId('');
    setVoterProvince('');
    setError('');
    setStep('id');
  }

  return (
    <div>
      <div className="card">
        <label>Terminal location</label>
        <select
          value={terminalProvince}
          onChange={(e) => setTerminalProvince(e.target.value)}
          disabled={step !== 'id'}
        >
          {PROVINCES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      {step === 'id' && (
        <div className="card">
          <h2>Enter your ID number</h2>
          <input
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="ID number"
          />
          <button className="active" onClick={checkId}>Continue</button>
        </div>
      )}

      {step === 'vote' && (
        <div className="card">
          <h2>Voting in {voterProvince}</h2>
          <p>You are registered in {voterProvince}. Choose one party.</p>
          <button
  onClick={() =>
    speak(`You are voting in ${voterProvince}. The parties are Red, Blue, Gold and Green.`)
  }
>
  Read aloud
</button>

          <div className="parties">
            {PARTIES.map((p) => (
              <button
                key={p.name}
                className="party"
                style={{ background: p.color }}
                onClick={() => castVote(p.name)}
              >
                {p.name} Party
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className="card">
          <h2>Thank you</h2>
          <p>Your vote has been recorded.</p>
          <button className="active" onClick={nextVoter}>Next voter</button>
        </div>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}