import { GLOSSARY, HISTORY, PEOPLE, PIPELINE } from '../content.js';
import codebase from '../data/codebase.json';

export default function Overview({ go }) {
  const checks = codebase.files.filter((f) => f.pkg.startsWith('checks') && f.name.endsWith('Check')).length;
  const byPkg = {};
  codebase.files.forEach((f) => { byPkg[f.pkg] = (byPkg[f.pkg] || 0) + 1; });
  const link = (page, text) => <a href={'#' + page} onClick={(e) => { e.preventDefault(); go(page); }}>{text}</a>;

  return (
    <>
      <h1>What is Checkstyle</h1>
      <p className="lead">It's basically a spell-checker for Java code. You give it your code and a list of rules, and it tells you where the code breaks them.</p>
      <p><a className="btn" href="https://checkstyle.org" target="_blank" rel="noreferrer">Visit the official site, checkstyle.org ↗</a></p>

      <div className="stats">
        <button className="stat" onClick={() => document.getElementById('history')?.scrollIntoView({ behavior: 'smooth' })}><b>2001</b><span>started</span></button>
        <button className="stat" onClick={() => go('files')}><b>{codebase.files.length}</b><span>source files</span></button>
        <a className="stat" href="https://checkstyle.org/checks.html" target="_blank" rel="noreferrer"><b>{checks}</b><span>rules ↗</span></a>
        <button className="stat" onClick={() => go('city')}><b>{Object.keys(byPkg).length}</b><span>packages</span></button>
      </div>

      <h2>So what does it actually do?</h2>
      <p>
        You know the red squiggle Word puts under a typo? Checkstyle does that for Java (and yes, that's why the logo
        has one). It'll tell you things like "this line is too long", "this method needs a comment" or "constants
        should be in UPPER_CASE".
      </p>
      <p>
        It never runs your code, it just reads it. Every rule is called a <b>check</b>, and a team picks the ones it
        cares about in an XML file. Two of those files come built in: <code>google_checks.xml</code> for Google's
        style and <code>sun_checks.xml</code> for Sun's.
      </p>
      <p>
        Most people never run it by hand. It usually runs through Maven or Gradle, inside IntelliJ or Eclipse, or on
        every PR in CI. If you do run it yourself, it looks like this:
      </p>
      <pre><code>{`java -jar checkstyle-all.jar -c /google_checks.xml MyFile.java
[WARN] MyFile.java:12:5: Missing a Javadoc comment. [MissingJavadocMethod]`}</code></pre>
      <p>
        That warning means: in <code>MyFile.java</code>, line 12, column 5, a method has no Javadoc. The name in
        brackets is the check that caught it.
      </p>

      <h2>What happens when you run it</h2>
      <p>I found it easiest to think of it as a pipeline. Your file goes through these classes, in this order:</p>
      <div className="flow">
        {PIPELINE.map((p, i) => (
          <span key={p.step} style={{ display: 'contents' }}>
            {i > 0 && <span className="arrow">→</span>}
            <span className="step" title={p.tech}>{p.step}</span>
          </span>
        ))}
      </div>
      <table>
        <thead><tr><th>#</th><th>Class</th><th>What it does</th></tr></thead>
        <tbody>
          {PIPELINE.map((p, i) => (
            <tr key={p.step}>
              <td style={{ width: 36 }}>{i + 1}</td>
              <td><b>{p.step}</b><div className="muted" style={{ fontSize: 12 }}>in <code>{p.pkg}</code></div></td>
              <td>{p.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="note">
        If you want to see this on the real files, open {link('city', 'the 3D view')} and hit <b>▶ Show how a run
        flows</b>. Javadoc checks work a bit differently: the comment itself gets parsed into its own small tree, so
        those checks can look inside <code>/** … */</code>.
      </div>

      <h2>Words that keep coming up</h2>
      <table>
        <tbody>{GLOSSARY.map(([w, m]) => <tr key={w}><td style={{ width: 170 }}><b>{w}</b></td><td>{m}</td></tr>)}</tbody>
      </table>

      <h2>Finding your way around the repo</h2>
      <p>The repo is big, but most of my time goes into the first four folders here.</p>
      <table>
        <thead><tr><th>Folder</th><th>What's in it</th></tr></thead>
        <tbody>
          <tr><td><code>src/main/java</code></td><td>The real code: the engine and all the checks. I've listed every file in {link('files', 'What each file does')}.</td></tr>
          <tr><td><code>src/main/resources</code></td><td>The Java grammar, the Google and Sun configs, and the message text.</td></tr>
          <tr><td><code>src/test/java</code></td><td>Tests. Each check has its own, like <code>LineLengthCheckTest</code>.</td></tr>
          <tr><td><code>src/test/resources</code></td><td>Small Java files the tests run on. A line that should fail has a <code>// violation</code> comment on it.</td></tr>
          <tr><td><code>src/it</code></td><td>Bigger tests that run whole style guides.</td></tr>
          <tr><td><code>src/site</code>, <code>src/xdocs-examples</code></td><td>checkstyle.org and the examples on it.</td></tr>
          <tr><td><code>config/</code></td><td>Config for all the tools that check Checkstyle's own code.</td></tr>
        </tbody>
      </table>
      <p>
        One thing that surprised me at first: Checkstyle runs on itself with nearly every check turned on, plus a
        bunch of other tools. One of them is <b>PIT</b>. It makes tiny changes to your code and fails the build if
        none of your tests notice. So every line you touch needs a test that actually covers it, and that's a big
        reason PRs take a few rounds.
      </p>

      <h2 id="history">A bit of history</h2>
      <table>
        <tbody>{HISTORY.map(([y, t]) => <tr key={y}><td style={{ width: 90 }}><b>{y}</b></td><td>{t}</td></tr>)}</tbody>
      </table>

      <h2>People you'll run into</h2>
      <table>
        <thead><tr><th>Name</th><th>GitHub</th><th>Who they are</th><th>Commits</th></tr></thead>
        <tbody>
          {PEOPLE.map(([n, gh, r, c]) => (
            <tr key={n}>
              <td>{n}</td>
              <td>{gh ? <a href={`https://github.com/${gh}`} target="_blank" rel="noreferrer">{gh}</a> : ''}</td>
              <td>{r}</td><td>{c}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted" style={{ fontSize: 13 }}>Commit counts are from <code>git shortlog</code> on my local clone.</p>

      <h2>Links I keep open</h2>
      <ul>
        <li><a href="https://checkstyle.org" target="_blank" rel="noreferrer">checkstyle.org</a>, where every check is documented</li>
        <li><a href="https://github.com/checkstyle/checkstyle" target="_blank" rel="noreferrer">The repo on GitHub</a></li>
        <li><a href="https://checkstyle.org/writingchecks.html" target="_blank" rel="noreferrer">Writing your own check</a></li>
        <li><a href="https://github.com/checkstyle/checkstyle/wiki/Checkstyle-GSoC-2026-Project-Ideas" target="_blank" rel="noreferrer">GSoC 2026 project ideas</a></li>
      </ul>
    </>
  );
}
