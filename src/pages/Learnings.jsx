import { useState } from 'react';
import { marked } from 'marked';
import { SITE_REPO } from '../links.js';

// Every .md file in /learnings shows up here. General notes and one note per issue are kept apart.
const general = import.meta.glob('/learnings/*.md', { query: '?raw', import: 'default', eager: true });
const issues = import.meta.glob('/learnings/issues/*.md', { query: '?raw', import: 'default', eager: true });

const newestFirst = (files) => Object.entries(files)
  .filter(([p]) => !p.endsWith('README.md'))
  .sort(([a], [b]) => b.localeCompare(a));

const titleOf = (md) => (md.match(/^#\s+(.+)$/m) || [, ''])[1];
const isOpen = (md) => md.includes('still in review');
const blanks = (md) => (md.match(/class="write-here"><\/div>/g) || []).length;
const idOf = (p) => 'note-' + p.split('/').pop().replace('.md', '');

function Note({ path, md }) {
  return (
    <div className="learning md" id={idOf(path)}>
      <div className="file">
        <span>{path.replace('/learnings/', 'learnings/')}</span>
        <a href={`${SITE_REPO}/edit/main${path}`} target="_blank" rel="noreferrer">Write in this note on GitHub ↗</a>
      </div>
      <div dangerouslySetInnerHTML={{ __html: marked.parse(md) }} />
    </div>
  );
}

export default function Learnings() {
  const [tab, setTab] = useState('issues');
  const g = newestFirst(general);
  const i = newestFirst(issues);
  const jump = (p) => document.getElementById(idOf(p))?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <>
      <h1>What I learnt</h1>
      <p className="lead">
        Notes I write as I figure things out. There's one note for every issue I've worked on, plus some general
        ones. The dashed boxes are where I still need to write something.
      </p>
      <p className="muted" style={{ fontSize: 13 }}>
        To fill one in, click "Write in this note" (it opens the file on GitHub) or open it locally, and replace{' '}
        <code>&lt;div class="write-here"&gt;&lt;/div&gt;</code> with your own text.
      </p>

      <div className="seg2" style={{ margin: '6px 0 18px' }}>
        <button className={tab === 'issues' ? 'on' : ''} onClick={() => setTab('issues')}>Issues I worked on ({i.length})</button>
        <button className={tab === 'general' ? 'on' : ''} onClick={() => setTab('general')}>General notes ({g.length})</button>
      </div>

      {tab === 'issues' && (
        <>
          <div className="issue-index">
            {i.map(([p, md]) => {
              const left = blanks(md);
              return (
                <button key={p} onClick={() => jump(p)}>
                  <span className={'dot ' + (isOpen(md) ? 'open' : 'merged')} />
                  <span className="t">{titleOf(md)}</span>
                  <span className={'left' + (left ? '' : ' done')}>{left ? `${left} to write` : 'done'}</span>
                </button>
              );
            })}
          </div>
          {i.map(([p, md]) => <Note key={p} path={p} md={md} />)}
        </>
      )}
      {tab === 'general' && g.map(([p, md]) => <Note key={p} path={p} md={md} />)}
    </>
  );
}
