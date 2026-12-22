import { useState } from 'react';
import VoterPortal from './VoterPortal';

export default function App() {
  const [view, setView] = useState('voter');

  return (
    <div className="app">
      <h1>Senzeleni E-Voting</h1>
      <nav>
        <button
          className={view === 'voter' ? 'active' : ''}
          onClick={() => setView('voter')}
        >
          Voter portal
        </button>
        <button
          className={view === 'analyst' ? 'active' : ''}
          onClick={() => setView('analyst')}
        >
          Analyst login
        </button>
      </nav>

      {view === 'voter' ? <VoterPortal /> : <p>Analyst dashboard coming next.</p>}
    </div>
  );
}