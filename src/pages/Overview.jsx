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
      <p className="lead">A spell-checker for Java code. It reads your code and points out places that break your team's style rules.</p>

      <div className="stats">
        <div className="stat"><b>2001</b><span>year it started</span></div>
        <div className="stat"><b>{codebase.files.length}</b><span>source files</span></div>
        <div className="stat"><b>{checks}</b><span>rules (checks)</span></div>
        <div className="stat"><b>{Object.keys(byPkg).length}</b><span>folders (packages)</span></div>
      </div>

      <h2>The idea in one minute</h2>
      <p>
        A spell-checker in Word underlines mistakes with a red squiggle. That's why Checkstyle's logo has one.
        Checkstyle does the same for Java, with messages like:
      </p>
      <ul>
        <li>"This line is too long."</li>
        <li>"This method has no comment explaining it."</li>
        <li>"This constant should be written in UPPER_CASE."</li>
      </ul>
      <p>
        It <b>only reads</b> the code; it never runs it. Each rule is called a <b>Check</b>. A team chooses the rules it
        wants in a settings file, so everyone's code looks the same. Two ready-made settings files come with it:
        Google's style (<code>google_checks.xml</code>) and Sun's (<code>sun_checks.xml</code>).
      </p>
      <p>
        You can run it from the command line, from build tools like Maven and Gradle, inside IntelliJ IDEA or
        Eclipse, or automatically on every change a team makes. Running it by hand looks like this:
      </p>
      <pre><code>{`java -jar checkstyle-all.jar -c /google_checks.xml MyFile.java
[WARN] MyFile.java:12:5: Missing a Javadoc comment. [MissingJavadocMethod]`}</code></pre>
      <p>Reading that warning: the problem is in <code>MyFile.java</code> at <b>line 12, column 5</b>. It says what's
        wrong ("Missing a Javadoc comment"), and the name in brackets is the rule that found it.</p>

      <h2>How one run works</h2>
      <p>When you run Checkstyle, your code passes through these steps in order. Think of a factory line:</p>
      <div className="flow">
        {PIPELINE.map((p, i) => (
          <span key={p.step} style={{ display: 'contents' }}>
            {i > 0 && <span className="arrow">→</span>}
            <span className="step" title={p.tech}>{p.step}</span>
          </span>
        ))}
      </div>
      <table>
        <thead><tr><th>#</th><th>Step</th><th>What happens, in plain words</th></tr></thead>
        <tbody>
          {PIPELINE.map((p, i) => (
            <tr key={p.step}>
              <td style={{ width: 36 }}>{i + 1}</td>
              <td><b>{p.step}</b><div className="muted" style={{ fontSize: 12 }}>folder: <code>{p.pkg}</code></div></td>
              <td>{p.text}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="note">
        You don't need to memorise this. In {link('city', 'the 3D codebase')}, press <b>▶ Show how a run flows</b> to
        see the same path drawn through the real files. Javadoc comments (<code>/** … */</code>) get their own
        little tree too, so Javadoc rules can look inside comments.
      </div>

      <h2>Words you'll see</h2>
      <table>
        <tbody>{GLOSSARY.map(([w, m]) => <tr key={w}><td style={{ width: 170 }}><b>{w}</b></td><td>{m}</td></tr>)}</tbody>
      </table>

      <h2>Where things live in the project</h2>
      <p>The Checkstyle repository has a few main folders. You will mostly work in the first four:</p>
      <table>
        <thead><tr><th>Folder</th><th>What's inside</th></tr></thead>
        <tbody>
          <tr><td><code>src/main/java</code></td><td>The actual program: the engine and every rule. Browse it in {link('files', 'What each file does')}.</td></tr>
          <tr><td><code>src/main/resources</code></td><td>The Java grammar, the ready-made Google/Sun settings and the error messages.</td></tr>
          <tr><td><code>src/test/java</code></td><td>Tests. Every rule has a test class, e.g. <code>LineLengthCheckTest</code>.</td></tr>
          <tr><td><code>src/test/resources</code></td><td>Small sample Java files used by tests. Lines with a problem are marked with a <code>// violation</code> comment.</td></tr>
          <tr><td><code>src/it</code></td><td>Bigger tests that run whole style guides.</td></tr>
          <tr><td><code>src/site</code>, <code>src/xdocs-examples</code></td><td>The checkstyle.org website and its examples.</td></tr>
          <tr><td><code>config/</code></td><td>Settings for the many tools that check Checkstyle's own code.</td></tr>
        </tbody>
      </table>
      <p>
        <b>Why reviews are strict:</b> Checkstyle checks its own code with almost every rule switched on, plus many
        other tools. One of them, <b>PIT</b>, deliberately breaks your code in small ways and fails the build if
        no test notices. So every line you change needs a test that really covers it.
      </p>

      <h2>A short history</h2>
      <table>
        <tbody>{HISTORY.map(([y, t]) => <tr key={y}><td style={{ width: 90 }}><b>{y}</b></td><td>{t}</td></tr>)}</tbody>
      </table>

      <h2>The people behind it</h2>
      <table>
        <thead><tr><th>Name</th><th>GitHub</th><th>What they do</th><th>Commits</th></tr></thead>
        <tbody>
          {PEOPLE.map(([n, gh, r, c]) => (
            <tr key={n}>
              <td>{n}</td>
              <td>{gh !== '—' ? <a href={`https://github.com/${gh}`} target="_blank" rel="noreferrer">{gh}</a> : '—'}</td>
              <td>{r}</td><td>{c}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted" style={{ fontSize: 13 }}>A commit is one saved change. Counts come from the project's own history.</p>

      <h2>Useful links</h2>
      <ul>
        <li><a href="https://checkstyle.org" target="_blank" rel="noreferrer">checkstyle.org</a>: the official site with every rule explained</li>
        <li><a href="https://github.com/checkstyle/checkstyle" target="_blank" rel="noreferrer">The code on GitHub</a></li>
        <li><a href="https://checkstyle.org/writingchecks.html" target="_blank" rel="noreferrer">How to write your own rule</a></li>
        <li><a href="https://github.com/checkstyle/checkstyle/wiki/Checkstyle-GSoC-2026-Project-Ideas" target="_blank" rel="noreferrer">GSoC 2026 project ideas</a></li>
      </ul>
    </>
  );
}
