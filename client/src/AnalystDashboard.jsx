import { useEffect, useState } from 'react';

const API = 'http://localhost:3001';
const COLORS = { Red: '#d62839', Blue: '#1d4ed8', Gold: '#d4a017', Green: '#2e9e4f' };
const VIEWS = ['Overall', 'Ballotia', 'Liberia', 'Votara', 'Franchisia'];

export default function AnalystDashboard() {
  const [token, setToken] = useState('');
  const [analystId, setAnalystId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);
  const [view, setView] = useState('Overall');

  async function login() {
    setError('');
    try {
      const res = await fetch(`${API}/api/analyst/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analystId, password }),
      });
      const data = await res.json();
      if (data.success) {
        setToken(data.token);
        setPassword('');
      } else {
        setError(data.reason || 'Login failed');
      }
    } catch (err) {
      setError('Cannot reach server');
    }
  }

  function logout() {
    setToken('');
    setResults(null);
    setAnalystId('');
  }

  useEffect(() => {
    if (!token) return;

    async function load() {
      try {
        const res = await fetch(`${API}/api/analyst/results`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          logout();
          return;
        }
        setResults(await res.json());
      } catch (err) {
        setError('Cannot reach server');
      }
    }

    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [token]);

  if (!token) {
    return (
      <div className="card">
        <h2>Analyst login</h2>
        <input
          value={analystId}
          onChange={(e) => setAnalystId(e.target.value)}
          placeholder="8-digit analyst ID"
          maxLength={8}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
        />
        <button className="active" onClick={login}>Log in</button>
        {error && <p className="error">{error}</p>}
      </div>
    );
  }

  if (!results) return <p>Loading results...</p>;

  const data = view === 'Overall' ? results.overall : results.provinces[view];
  const turnout = data.registered
    ? ((data.totalVotes / data.registered) * 100).toFixed(1)
    : '0.0';
  const max = Math.max(1, ...data.ranking.map((r) => r.votes));

  return (
    <div>
      <div className="tabs">
        {VIEWS.map((v) => (
          <button key={v} className={view === v ? 'active' : ''} onClick={() => setView(v)}>
            {v}
          </button>
        ))}
        <button onClick={logout}>Log out</button>
      </div>

      <div className="stats">
        <div className="card stat">
          <span>Total votes</span>
          <strong>{data.totalVotes}</strong>
        </div>
        <div className="card stat">
          <span>Registered voters</span>
          <strong>{data.registered}</strong>
        </div>
        <div className="card stat">
          <span>Turnout</span>
          <strong>{turnout}%</strong>
        </div>
      </div>

      <div className="card">
        <h2>Live ranking: {view}</h2>
        {data.ranking.map((r, i) => (
          <div key={r.party} className="bar-row">
            <span className="bar-label">{i + 1}. {r.party}</span>
            <div className="bar-track">
              <div
                className="bar"
                style={{ width: `${(r.votes / max) * 100}%`, background: COLORS[r.party] }}
              />
            </div>
            <span className="bar-count">{r.votes}</span>
          </div>
        ))}
        <p className="note">Updates every 3 seconds</p>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}