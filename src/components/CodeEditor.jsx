import { useEffect, useMemo, useState } from 'react';

// ---------- tiny Java highlighter (VS Code "Dark+" colours) ----------
const KEYWORDS = new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum '
  + 'extends final finally float for goto if implements import instanceof int interface long native new package private '
  + 'protected public return short static strictfp super switch synchronized this throw throws transient try void volatile '
  + 'while var record sealed permits non-sealed yield true false null').split(' '));
const CONTROL = new Set('if else for while do switch case default break continue return throw try catch finally yield'.split(' '));
const TOKEN = /("""[\s\S]*?"""|\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+'|@[A-Za-z_][\w.]*|\b\d[\d_]*(?:\.\d+)?[lLfFdD]?\b|\b[A-Za-z_$][\w$]*\b)/g;

function classify(t) {
  if (t.startsWith('/*') || t.startsWith('//')) return t.startsWith('/**') ? 'doc' : 'com';
  if (t[0] === '"' || t[0] === "'") return 'str';
  if (t[0] === '@') return 'ann';
  if (/^\d/.test(t)) return 'num';
  if (CONTROL.has(t)) return 'ctl';
  if (KEYWORDS.has(t)) return 'kw';
  if (/^[A-Z]/.test(t)) return /^[A-Z0-9_]+$/.test(t) && t.length > 1 ? 'const' : 'type';
  return null;
}

// Returns lines, each a list of [text, className].
function highlight(src) {
  const parts = [];
  let last = 0;
  for (const m of src.matchAll(TOKEN)) {
    if (m.index > last) parts.push([src.slice(last, m.index), null]);
    parts.push([m[0], classify(m[0])]);
    last = m.index + m[0].length;
  }
  if (last < src.length) parts.push([src.slice(last), null]);
  const lines = [[]];
  for (const [text, cls] of parts) {
    const pieces = text.split('\n');
    pieces.forEach((p, i) => {
      if (i > 0) lines.push([]);
      if (p) lines.at(-1).push([p, cls]);
    });
  }
  return lines;
}

const cache = new Map();
async function load(path) {
  if (!cache.has(path)) {
    const url = import.meta.env.DEV ? `/api/source?path=${encodeURIComponent(path)}` : `${import.meta.env.BASE_URL}source/${path}`;
    cache.set(path, fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status)))));
  }
  return cache.get(path);
}

function JavaIcon() {
  return <span className="vsc-jicon">J</span>;
}

export default function CodeEditor({ tabs, active, onActivate, onClose, onExit, repoDir, exitLabel = 'Back to 3D' }) {
  const file = tabs.find((t) => t.path === active) || tabs[0];
  const [state, setState] = useState({ path: null, text: '', error: null });

  useEffect(() => {
    if (!file) return;
    let live = true;
    setState({ path: file.path, text: '', error: null, loading: true });
    load(file.path).then(
      (text) => live && setState({ path: file.path, text, error: null }),
      () => live && setState({ path: file.path, text: '', error: 'Could not load this file.' }),
    );
    return () => { live = false; };
  }, [file?.path]);

  const lines = useMemo(() => (state.text ? highlight(state.text) : []), [state.text]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onExit();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'w' && file) { e.preventDefault(); onClose(file.path); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [file, onClose, onExit]);

  if (!file) return null;
  const crumbs = file.path.split('/');
  const mine = file.prs.filter((p) => !p.sweep);

  return (
    <div className="vsc">
      <div className="vsc-tabs">
        {tabs.map((t) => (
          <div key={t.path} className={'vsc-tab' + (t.path === file.path ? ' on' : '')} onClick={() => onActivate(t.path)}
            onMouseDown={(e) => { if (e.button === 1) { e.preventDefault(); onClose(t.path); } }} title={t.path}>
            <JavaIcon />
            <span>{t.name}.java</span>
            <button className="vsc-x" title="Close (⌘W)" onClick={(e) => { e.stopPropagation(); onClose(t.path); }}>×</button>
          </div>
        ))}
        <div className="vsc-actions">
          {repoDir && <a className="vsc-btn" href={`vscode://file${repoDir}/${file.path}`} title="Opens your local copy in Visual Studio Code">Open in VS Code</a>}
          <a className="vsc-btn" href={`https://github.com/checkstyle/checkstyle/blob/master/${file.path}`} target="_blank" rel="noreferrer">GitHub ↗</a>
          <button className="vsc-btn" onClick={onExit} title="Esc">{exitLabel}</button>
        </div>
      </div>
      <div className="vsc-crumbs">
        {crumbs.map((c, i) => (
          <span key={i}>{i > 0 && <span className="sep">›</span>}{i === crumbs.length - 1 ? <><JavaIcon /> {c}</> : c}</span>
        ))}
      </div>
      <div className="vsc-body">
        {state.error && <div className="vsc-msg">{state.error}</div>}
        {!state.error && !state.text && <div className="vsc-msg">Loading…</div>}
        {lines.length > 0 && (
          <pre className="vsc-code">
            {lines.map((toks, i) => (
              <div className="vsc-line" key={i}>
                <span className="vsc-num">{i + 1}</span>
                <span className="vsc-src">{toks.length === 0 ? ' ' : toks.map(([t, c], j) => (c ? <span key={j} className={'t-' + c}>{t}</span> : t))}</span>
              </div>
            ))}
          </pre>
        )}
      </div>
      <div className="vsc-status">
        <span>⎇ master</span>
        <span>{file.pkg}</span>
        {mine.length > 0 && <span>✓ changed in {mine.map((p) => '#' + p.number).join(', ')}</span>}
        <span className="right">Ln {lines.length || file.loc}</span>
        <span>UTF-8</span>
        <span>Java</span>
      </div>
    </div>
  );
}
