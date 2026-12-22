import { useEffect, useState } from 'react';
import VoterPortal from './VoterPortal';
import AnalystDashboard from './AnalystDashboard';
import { LANGS, T } from './i18n';

export default function App() {
  const [view, setView] = useState('voter');
  const [big, setBig] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [lang, setLang] = useState('en');
  const t = T[lang];

  useEffect(() => {
    document.body.classList.toggle('big', big);
    document.body.classList.toggle('contrast', contrast);
  }, [big, contrast]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="app">
      <h1>{t.title}</h1>

      <div className="tabs" role="group" aria-label="Accessibility options">
        <button className={big ? 'active' : ''} aria-pressed={big} onClick={() => setBig(!big)}>
          {t.larger}
        </button>
        <button className={contrast ? 'active' : ''} aria-pressed={contrast} onClick={() => setContrast(!contrast)}>
          {t.contrast}
        </button>
        <div className="lang">
          <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={t.language}>
            {Object.entries(LANGS).map(([code, name]) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
        </div>
      </div>

      <nav>
        <button className={view === 'voter' ? 'active' : ''} onClick={() => setView('voter')}>
          {t.voter}
        </button>
        <button className={view === 'analyst' ? 'active' : ''} onClick={() => setView('analyst')}>
          {t.analyst}
        </button>
      </nav>

      {view === 'voter' ? <VoterPortal t={t} lang={lang} /> : <AnalystDashboard />}
    </div>
  );
}