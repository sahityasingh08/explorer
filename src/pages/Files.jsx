import { useEffect, useMemo, useRef, useState } from 'react';
import codebase from '../data/codebase.json';
import { PACKAGE_ROLES, PR_NOTES } from '../content.js';
import { fileModel, STATUS_LABEL } from '../model.js';
import CodeEditor from '../components/CodeEditor.jsx';
import { docUrl } from '../links.js';

const GH = 'https://github.com/checkstyle/checkstyle/blob/master/';

// What sort of thing a file is, from its name and parent type. Helps read the codebase by role.
function roleOf(f) {
  if (f.name === 'package-info') return 'Package docs';
  if (/Check$/.test(f.name) || /Check$/.test(f.parent || '')) return 'Check';
  if (/Filter$/.test(f.name)) return 'Filter';
  if (/Logger$|Formatter$/.test(f.name)) return 'Output';
  if (/Exception$/.test(f.name)) return 'Exception';
  if (f.type === 'interface' || f.type === 'annotation') return 'API';
  if (/Util|Utils$/.test(f.name)) return 'Utility';
  return 'Engine';
}

const ROLES = ['All', 'Check', 'Engine', 'API', 'Filter', 'Output', 'Utility'];
const STATUS = [['all', 'Everything'], ['mine', 'Changed by me'], ['base', 'Not touched yet']];

export default function Files() {
  const { files, pkgs } = fileModel();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('All');
  const [status, setStatus] = useState('all');
  const [open, setOpen] = useState(null); // path of the expanded row
  const [tabs, setTabs] = useState([]);
  const [active, setActive] = useState(null);
  const [viewer, setViewer] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && document.activeElement !== searchRef.current && !viewer) { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewer]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return pkgs.map((p) => ({
      ...p,
      files: p.files.filter((f) => {
        if (role !== 'All' && roleOf(f) !== role) return false;
        if (status === 'mine' && !(f.kind === 'merged' || f.kind === 'open')) return false;
        if (status === 'base' && f.kind !== 'base') return false;
        if (!needle) return true;
        return (f.name + ' ' + f.about + ' ' + f.pkg).toLowerCase().includes(needle);
      }),
    })).filter((p) => p.files.length);
  }, [pkgs, q, role, status]);
  const total = shown.reduce((n, p) => n + p.files.length, 0);

  const openCode = (f) => {
    setTabs((t) => (t.some((x) => x.path === f.path) ? t : [...t, f]));
    setActive(f.path); setViewer(true);
  };
  const closeTab = (path) => setTabs((t) => {
    const i = t.findIndex((x) => x.path === path);
    const next = t.filter((x) => x.path !== path);
    if (path === active) setActive(next[Math.max(0, i - 1)]?.path || null);
    if (!next.length) setViewer(false);
    return next;
  });
  const jump = (pkg) => document.getElementById('pkg-' + pkg)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="filesref">
      <aside className="files-nav">
        <div className="total"><b>{total}</b> {total === files.length ? 'files' : `of ${files.length} files`} in <b>{shown.length}</b> packages</div>
        <div className="eyebrow">Packages</div>
        {shown.map((p) => (
          <button key={p.pkg} onClick={() => jump(p.pkg)}>
            <span>{p.pkg}</span><span className="n">{p.files.length}</span>
          </button>
        ))}
      </aside>

      <section className="files-main">
        <header className="page-head">
          <div className="eyebrow">Reference</div>
          <h1>What each file does</h1>
          <p className="lead">All {files.length} files in Checkstyle's main source folder. Open a row to read more about
            it or jump into the code.</p>
          <p className="muted" style={{ fontSize: 13, margin: '-10px 0 0' }}>
            The short descriptions come straight from each class's own Javadoc. The labels are my own grouping:
            Check is a rule, Engine runs things, API is what check authors build on, Filter hides problems, Output
            prints them, and Utility is helpers. A <span className="dot merged" style={{ verticalAlign: -1 }} /> yellow
            dot means I've changed that file.
          </p>
        </header>

        <div className="filterbar">
          <div className="searchbox">
            <span className="icon">⌕</span>
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search names and descriptions" />
            <kbd>/</kbd>
          </div>
          <div className="seg2">
            {ROLES.map((r) => <button key={r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>{r}</button>)}
          </div>
          <div className="seg2">
            {STATUS.map(([k, l]) => <button key={k} className={status === k ? 'on' : ''} onClick={() => setStatus(k)}>{l}</button>)}
          </div>
          <span className="count">{total} file{total === 1 ? '' : 's'}</span>
        </div>

        {shown.length === 0 && <div className="empty">No file matches. Try a shorter word, or set the filters back to All and Everything.</div>}

        {shown.map((p) => (
          <div key={p.pkg} id={'pkg-' + p.pkg} className="pkgsec">
            <div className="pkgsec-head">
              <h2>{p.pkg}</h2>
              <span className="muted">{p.files.length} files</span>
            </div>
            {PACKAGE_ROLES[p.pkg] && <p className="pkgsec-role">{PACKAGE_ROLES[p.pkg]}</p>}
            <div className="ftable">
              {p.files.map((f) => {
                const isOpen = open === f.path;
                const mine = f.prs.filter((x) => !x.sweep);
                return (
                  <div key={f.path} className={'frow' + (isOpen ? ' open' : '')}>
                    <button className="frow-main" onClick={() => setOpen(isOpen ? null : f.path)} aria-expanded={isOpen}>
                      <span className={'dot ' + f.kind} title={STATUS_LABEL[f.kind]} />
                      <span className="fname">{f.name}</span>
                      <span className="tag" role="button" title={`Show only ${roleOf(f)} files`} onClick={(e) => { e.stopPropagation(); setRole(roleOf(f)); }}>{roleOf(f)}</span>
                      <span className="fdesc">{f.desc}</span>
                      <span className="floc">{f.loc}</span>
                      <span className="chev">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && (
                      <div className="frow-body">
                        <p className="about">{f.about || f.desc}</p>
                        <dl className="facts">
                          <dt>Kind</dt><dd>{f.type}{f.parent ? <>, {f.relation} <code>{f.parent}</code></> : null}</dd>
                          <dt>Size</dt><dd>{f.loc} lines</dd>
                          <dt>Status</dt><dd><span className={'dot ' + f.kind} /> {STATUS_LABEL[f.kind]}</dd>
                          {f.props.length > 0 && <><dt>Settings</dt><dd className="chips">{f.props.map((x) => <code key={x}>{x}</code>)}</dd></>}
                          {f.doc && <><dt>Docs</dt><dd><a href={docUrl(f.doc)} target="_blank" rel="noreferrer">checkstyle.org/{f.doc} ↗</a></dd></>}
                          <dt>Test</dt><dd>{f.test ? <a href={GH + f.test} target="_blank" rel="noreferrer">{f.name}Test.java ↗</a> : <span className="muted">no test with a matching name</span>}</dd>
                          {mine.length > 0 && <><dt>My PRs</dt><dd>{mine.map((x) => (
                            <div key={x.number}><a href={x.url} target="_blank" rel="noreferrer">#{x.number}</a> {x.title}
                              <span className="muted"> · {x.state}{PR_NOTES[`${x.repo}#${x.number}`] ? ' · ' + PR_NOTES[`${x.repo}#${x.number}`][0] : ''}</span></div>
                          ))}</dd></>}
                        </dl>
                        <div className="actions">
                          <button className="btn primary" onClick={() => openCode(f)}>Read the code</button>
                          {__REPO_DIR__ && <a className="btn" href={`vscode://file${__REPO_DIR__}/${f.path}`}>Open in VS Code</a>}
                          {f.doc && <a className="btn" href={docUrl(f.doc)} target="_blank" rel="noreferrer">Docs on checkstyle.org ↗</a>}
                          <a className="btn" href={GH + f.path} target="_blank" rel="noreferrer">GitHub ↗</a>
                          <a className="btn ghost" href={'#city'} onClick={() => sessionStorage.setItem('focusFile', f.name)}>Show in 3D</a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {viewer && tabs.length > 0 && (
        <div className="viewer-overlay">
          <CodeEditor tabs={tabs} active={active} onActivate={setActive} onClose={closeTab}
            onExit={() => setViewer(false)} repoDir={__REPO_DIR__} exitLabel="Close" />
        </div>
      )}
      {!viewer && tabs.length > 0 && (
        <button className="btn primary floating" onClick={() => setViewer(true)}>Open editor ({tabs.length})</button>
      )}
    </div>
  );
}
