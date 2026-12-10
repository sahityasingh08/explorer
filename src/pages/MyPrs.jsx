import { useState } from 'react';
import prsData from '../data/prs.json';
import { PR_NOTES } from '../content.js';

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
  const shown = prs.filter((p) => cat === 'All' || p.cat === cat);
  const merged = prs.filter((p) => p.state === 'merged');

  return (
    <>
      <h1>My PRs</h1>
      <p className="lead">Every change I've sent to Checkstyle and related projects, explained simply.
        A <b>PR</b> (pull request) is a proposed change; <b>merged</b> means it was accepted. Click a number to open it on GitHub.</p>
      <div className="stats">
        <div className="stat"><b>{merged.length}</b><span>accepted (merged)</span></div>
        <div className="stat"><b>{prs.length - merged.length}</b><span>waiting for review</span></div>
        <div className="stat"><b>{merged.filter((p) => p.repo === 'checkstyle/checkstyle').length}</b><span>accepted in Checkstyle itself</span></div>
        <div className="stat"><b>+{merged.reduce((s, p) => s + p.additions, 0).toLocaleString()}</b><span>lines of code added</span></div>
      </div>
      <div className="chips">
        {cats.map((c) => (
          <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>
            {c} ({c === 'All' ? prs.length : prs.filter((p) => p.cat === c).length})
          </button>
        ))}
      </div>
      {shown.map((p) => (
        <div className="pr" key={prKey(p)}>
          <div className="head">
            <span className={'badge ' + p.state}>{p.state}</span>
            <a className="num" href={p.url} target="_blank" rel="noreferrer">#{p.number}</a>
            <span>{p.title.replace(/^Issue #\d+:\s*/, '')}</span>
            <span className="repo">{p.repo}</span>
            <span className="date">{p.merged || `opened ${p.created}`}</span>
          </div>
          {p.note && <p>{p.note}</p>}
          <div className="layer">
            <span className="badge grey">{p.cat}</span>{' '}
            +{p.additions} / −{p.deletions} · {p.files.length} files · {layerOf(p.files).map(([k, n]) => `${k} (${n})`).join(', ')}
            {(() => { const m = p.title.match(/^Issue #(\d+)/); return m ? <> · <a href={`https://github.com/${p.repo}/issues/${m[1]}`} target="_blank" rel="noreferrer">issue #{m[1]}</a></> : null; })()}
          </div>
          <details>
            <summary>Files changed</summary>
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
