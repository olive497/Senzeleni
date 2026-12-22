import { useState } from 'react';

const API = 'http://localhost:3001';
const PROVINCES = ['Ballotia', 'Liberia', 'Votara', 'Franchisia'];
const PARTIES = [
  { name: 'Red', color: '#d62839' },
  { name: 'Blue', color: '#1d4ed8' },
  { name: 'Gold', color: '#d4a017' },
  { name: 'Green', color: '#2e9e4f' },
];
const VOICE = { en: 'en-ZA', zu: 'zu-ZA', af: 'af-ZA' };

function speak(text, lang) {
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = VOICE[lang];
  window.speechSynthesis.speak(utterance);
}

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

export default function VoterPortal({ t, lang }) {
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
        <label>{t.terminal}</label>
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
          <h2>{t.enterId}</h2>
          <input
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder={t.idPlaceholder}
          />
          <button className="active" onClick={checkId}>{t.continue}</button>
        </div>
      )}

      {step === 'vote' && (
        <div className="card">
          <h2>{t.votingIn} {voterProvince}</h2>
          <p>{t.registeredIn} {voterProvince}. {t.choose}</p>
          <button onClick={() => speak(t.speech.replace('{p}', voterProvince), lang)}>
            {t.read}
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
          <h2>{t.thanks}</h2>
          <p>{t.recorded}</p>
          <button className="active" onClick={nextVoter}>{t.next}</button>
        </div>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}