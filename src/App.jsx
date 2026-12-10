import { useState, useEffect, lazy, Suspense } from 'react';
import Overview from './pages/Overview.jsx';
import MyPrs from './pages/MyPrs.jsx';
import Learnings from './pages/Learnings.jsx';
import Improve from './pages/Improve.jsx';
import Files from './pages/Files.jsx';
import Community from './pages/Community.jsx';
import { ChatIcon, GitHubIcon, GlobeIcon, MenuIcon } from './components/Icons.jsx';
import { CS_SITE, DISCORD_INVITE, GH, ME, REPO, SITE_REPO } from './links.js';

const City = lazy(() => import('./pages/City.jsx'));

const PAGES = [
  ['overview', 'What is Checkstyle'],
  ['city', 'Codebase in 3D'],
  ['files', 'What each file does'],
  ['prs', 'My PRs'],
  ['learnings', 'What I learnt'],
  ['improve', 'What can improve'],
  ['community', 'Community'],
];
const known = (h) => (PAGES.some(([id]) => id === h) ? h : 'overview');
const ext = { target: '_blank', rel: 'noreferrer' };

export default function App() {
  const [page, setPage] = useState(() => known(location.hash.slice(1)));
  const [menu, setMenu] = useState(false);
  const go = (p) => { setPage(p); setMenu(false); location.hash = p; window.scrollTo(0, 0); };
  useEffect(() => {
    const onHash = () => { setPage(known(location.hash.slice(1))); setMenu(false); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { document.body.classList.toggle('menu-open', menu); }, [menu]);
  const full = page === 'city';

  return (
    <>
      <div className="topbar">
        <a className="brand" href="#overview" onClick={(e) => { e.preventDefault(); go('overview'); }} aria-label="Checkstyle Explorer home">
          <span className="logo"><img src={`${import.meta.env.BASE_URL}checkstyle-logo.png`} alt="Checkstyle" /></span>
          <span className="word">explorer</span>
        </a>
        <nav className={'tabs' + (menu ? ' open' : '')}>
          {PAGES.map(([id, label]) => (
            <button key={id} className={page === id ? 'active' : ''} onClick={() => go(id)}>{label}</button>
          ))}
          <div className="tabs-extra">
            <a href={CS_SITE} {...ext}><GlobeIcon size={16} /> checkstyle.org</a>
            <a href={DISCORD_INVITE} {...ext}><ChatIcon size={16} /> Checkstyle Discord</a>
            <a href={`${GH}/${REPO}`} {...ext}><GitHubIcon size={16} /> Checkstyle on GitHub</a>
          </div>
        </nav>
        <div className="top-icons">
          <a href={CS_SITE} {...ext} title="checkstyle.org" aria-label="checkstyle.org"><GlobeIcon /></a>
          <a href={DISCORD_INVITE} {...ext} title="Checkstyle Discord" aria-label="Checkstyle Discord"><ChatIcon /></a>
          <a href={`${GH}/${REPO}`} {...ext} title="Checkstyle on GitHub" aria-label="Checkstyle on GitHub"><GitHubIcon /></a>
        </div>
        <button className="menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}><MenuIcon open={menu} /></button>
      </div>
      {menu && <div className="scrim" onClick={() => setMenu(false)} />}
      <div className="layout">
        <main className={page === 'city' || page === 'files' ? 'main wide' : 'main'}>
          {page === 'overview' && <Overview go={go} />}
          {page === 'city' && <Suspense fallback={<p style={{ padding: 24 }}>Loading the 3D view…</p>}><City /></Suspense>}
          {page === 'files' && <Files />}
          {page === 'prs' && <MyPrs />}
          {page === 'learnings' && <Learnings />}
          {page === 'improve' && <Improve />}
          {page === 'community' && <Community />}
        </main>
      </div>
      {!full && (
        <footer className="footer">
          <div className="footer-in">
            <div>
              <b>Checkstyle Explorer</b>
              <span>Made by <a href={`${GH}/${ME}`} {...ext}>{ME}</a> while learning Checkstyle.</span>
            </div>
            <nav>
              <a href={DISCORD_INVITE} {...ext}>Discord</a>
              <a href={`${GH}/${REPO}`} {...ext}>Checkstyle on GitHub</a>
              <a href={CS_SITE} {...ext}>checkstyle.org</a>
              <a href={SITE_REPO} {...ext}>This site's code</a>
              <a href="#community" onClick={(e) => { e.preventDefault(); go('community'); }}>All links</a>
            </nav>
          </div>
        </footer>
      )}
    </>
  );
}
