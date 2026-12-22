import { useEffect, useState } from 'react';
import VoterPortal from './VoterPortal';
import AnalystDashboard from './AnalystDashboard';

export default function App() {
  const [view, setView] = useState('voter');
  const [big, setBig] = useState(false);
  const [contrast, setContrast] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('big', big);
    document.body.classList.toggle('contrast', contrast);
  }, [big, contrast]);

  return (
    <div className="app">
      <h1>Senzeleni E-Voting</h1>

      <div className="tabs" role="group" aria-label="Accessibility options">
        <button className={big ? 'active' : ''} aria-pressed={big} onClick={() => setBig(!big)}>
          Larger text
        </button>
        <button className={contrast ? 'active' : ''} aria-pressed={contrast} onClick={() => setContrast(!contrast)}>
          High contrast
        </button>
      </div>

      <nav>
        <button className={view === 'voter' ? 'active' : ''} onClick={() => setView('voter')}>
          Voter portal
        </button>
        <button className={view === 'analyst' ? 'active' : ''} onClick={() => setView('analyst')}>
          Analyst login
        </button>
      </nav>

      {view === 'voter' ? <VoterPortal /> : <AnalystDashboard />}
    </div>
  );
}