import { useState } from 'react';
import prsData from '../data/prs.json';
import { PR_NOTES } from '../content.js';
import Linkify from '../components/Linkify.jsx';
import { docUrl } from '../links.js';

// PRs that added a check, and that check's page on checkstyle.org.
const LIVE = { 21466: 'checks/coding/finalpatternvariable.html', 21116: 'checks/javadoc/inappropriatejavadocblocktagsonfield.html' };

const MAIN = 'src/main/java/com/puppycrawl/tools/checkstyle/';

function layerOf(files) {
  const counts = {};
  for (const f of files) {
    let k;
    if (f.path.startsWith(MAIN)) k = f.path.slice(MAIN.length).split('/').slice(0, -1).join('/') || '(core)';
    else if (f.path.startsWith('src/test')) k = 'tests';
    else if (f.path.startsWith('src/it')) k = 'integration tests';
    else if (f.path.startsWith('src/site') || f.path.startsWith('src/xdocs')) k = 'site/docs';
    else if (f.path.startsWith('config') || f.path.startsWith('.ci') || f.path === 'pom.xml') k = 'build/CI config';
    else k = 'other';
    counts[k] = (counts[k] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

export const prKey = (p) => `${p.repo}#${p.number}`;

export default function MyPrs() {
  const prs = prsData.prs.map((p) => ({ ...p, cat: (PR_NOTES[prKey(p)] || ['Other'])[0], note: (PR_NOTES[prKey(p)] || [])[1] }));
  const cats = ['All', ...new Set(prs.map((p) => p.cat))];
  const [cat, setCat] = useState('All');
  const [state, setState] = useState('all'); // all / merged / open / main
  const shown = prs.filter((p) => (cat === 'All' || p.cat === cat)
    && (state === 'all' || (state === 'main' ? p.state === 'merged' && p.repo === 'checkstyle/checkstyle' : p.state === state)));
  const pick = (s) => setState(state === s ? 'all' : s);
  const merged = prs.filter((p) => p.state === 'merged');

  return (
    <>
      <h1>My PRs</h1>
      <p className="lead">Everything I've sent to Checkstyle and a few related projects, with a short note on what
        each one was about. Click a number to see it on GitHub.</p>
      <div className="stats">
        <button className={'stat' + (state === 'merged' ? ' on' : '')} onClick={() => pick('merged')}><b>{merged.length}</b><span>merged</span></button>
        <button className={'stat' + (state === 'open' ? ' on' : '')} onClick={() => pick('open')}><b>{prs.length - merged.length}</b><span>still in review</span></button>
        <button className={'stat' + (state === 'main' ? ' on' : '')} onClick={() => pick('main')}><b>{merged.filter((p) => p.repo === 'checkstyle/checkstyle').length}</b><span>merged in the main repo</span></button>
        <a className="stat" href={`https://github.com/pulls?q=${encodeURIComponent('is:pr author:sahityasingh08 is:merged')}`} target="_blank" rel="noreferrer"><b>+{merged.reduce((s, p) => s + p.additions, 0).toLocaleString()}</b><span>lines added ↗</span></a>
      </div>
      <div className="chips">
        {cats.map((c) => (
          <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>
            {c} ({c === 'All' ? prs.length : prs.filter((p) => p.cat === c).length})
          </button>
        ))}
      </div>
      {(state !== 'all' || cat !== 'All') && (
        <p className="muted small">Showing {shown.length} of {prs.length}. <button className="linkbtn" onClick={() => { setState('all'); setCat('All'); }}>Show all</button></p>
      )}
      {shown.map((p) => (
        <div className="pr" key={prKey(p)}>
          <div className="head">
            <span className={'badge ' + p.state}>{p.state}</span>
            <a className="num" href={p.url} target="_blank" rel="noreferrer">#{p.number}</a>
            <a className="prtitle" href={p.url} target="_blank" rel="noreferrer">{p.title.replace(/^Issue #\d+:\s*/, '')}</a>
            <a className="repo" href={`https://github.com/${p.repo}`} target="_blank" rel="noreferrer">{p.repo}</a>
            <span className="date">{p.merged || `opened ${p.created}`}</span>
          </div>
          {p.note && <p><Linkify text={p.note} repo={p.repo} /></p>}
          {p.repo === 'checkstyle/checkstyle' && LIVE[p.number] && (
            <p className="small"><a href={docUrl(LIVE[p.number])} target="_blank" rel="noreferrer">See this check on checkstyle.org ↗</a></p>
          )}
          <div className="layer">
            <button className="badge grey" onClick={() => setCat(p.cat)} title="Show only this kind">{p.cat}</button>{' '}
            +{p.additions} / −{p.deletions} · {p.files.length} files · {layerOf(p.files).map(([k, n]) => `${k} (${n})`).join(', ')}
            {(() => { const m = p.title.match(/^Issue #(\d+)/); return m ? <> · <a href={`https://github.com/${p.repo}/issues/${m[1]}`} target="_blank" rel="noreferrer">issue #{m[1]}</a></> : null; })()}
          </div>
          <details>
            <summary>Files changed</summary>
            <a className="small" href={`${p.url}/files`} target="_blank" rel="noreferrer">See the full diff on GitHub ↗</a>
            <ul className="files">
              {p.files.map((f) => (
                <li key={f.path}>
                  <a href={`https://github.com/${p.repo}/blob/master/${f.path}`} target="_blank" rel="noreferrer">{f.path}</a>{' '}
                  <span className="add">+{f.add}</span> <span className="del">−{f.del}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      ))}
    </>
  );
}
