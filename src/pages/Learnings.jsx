import { marked } from 'marked';

// Every .md file in /learnings shows up here. Newest file name first.
const files = import.meta.glob('/learnings/*.md', { query: '?raw', import: 'default', eager: true });

export default function Learnings() {
  const notes = Object.entries(files)
    .filter(([p]) => !p.endsWith('README.md'))
    .sort(([a], [b]) => b.localeCompare(a));

  return (
    <>
      <h1>What I learnt</h1>
      <p className="lead">
        Add a file like <code>learnings/2026-12-12-my-topic.md</code> and it appears here instantly. Edit it in any editor.
      </p>
      {notes.length === 0 && <p>No notes yet.</p>}
      {notes.map(([p, md]) => (
        <div className="learning md" key={p}>
          <div className="file">{p.replace('/learnings/', '')}</div>
          <div dangerouslySetInnerHTML={{ __html: marked.parse(md) }} />
        </div>
      ))}
    </>
  );
}
