import { useState, useEffect, lazy, Suspense } from 'react';
import Overview from './pages/Overview.jsx';
import MyPrs from './pages/MyPrs.jsx';
import Learnings from './pages/Learnings.jsx';
import Improve from './pages/Improve.jsx';
import Files from './pages/Files.jsx';
import prsData from './data/prs.json';
import codebase from './data/codebase.json';

const City = lazy(() => import('./pages/City.jsx'));

const PAGES = [
  ['overview', 'What is Checkstyle'],
  ['city', 'Codebase in 3D'],
  ['files', 'What each file does'],
  ['prs', 'My PRs'],
  ['learnings', 'What I learnt'],
  ['improve', 'What can improve'],
];

export default function App() {
  const [page, setPage] = useState(() => location.hash.slice(1) || 'overview');
  const go = (p) => { setPage(p); location.hash = p; window.scrollTo(0, 0); };
  useEffect(() => {
    const onHash = () => setPage(location.hash.slice(1) || 'overview');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <>
      <div className="topbar">
        <a className="brand" href="#overview" onClick={() => go('overview')} aria-label="Checkstyle Explorer home">
          <span className="logo"><img src={`${import.meta.env.BASE_URL}checkstyle-logo.png`} alt="Checkstyle" /></span>
          <span className="word">explorer</span>
        </a>
        <nav className="tabs">
          {PAGES.map(([id, label]) => (
            <button key={id} className={page === id ? 'active' : ''} onClick={() => go(id)}>{label}</button>
          ))}
        </nav>
        <div className="meta">code @ {codebase.commit} · PRs {prsData.generated}</div>
      </div>
      <div className="layout">
        <main className={page === 'city' || page === 'files' ? 'main wide' : 'main'}>
          {page === 'overview' && <Overview go={go} />}
          {page === 'city' && <Suspense fallback={<p style={{ padding: 24 }}>Loading 3D view…</p>}><City /></Suspense>}
          {page === 'files' && <Files />}
          {page === 'prs' && <MyPrs />}
          {page === 'learnings' && <Learnings />}
          {page === 'improve' && <Improve />}
        </main>
      </div>
    </>
  );
}
