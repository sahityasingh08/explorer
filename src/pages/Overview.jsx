import { HISTORY, PEOPLE, PIPELINE } from '../content.js';
import codebase from '../data/codebase.json';

export default function Overview({ go }) {
  const checks = codebase.files.filter((f) => f.pkg.startsWith('checks') && f.name.endsWith('Check')).length;
  const byPkg = {};
  codebase.files.forEach((f) => { byPkg[f.pkg] = (byPkg[f.pkg] || 0) + 1; });

  return (
    <>
      <h1>What is Checkstyle</h1>
      <p className="lead">A development tool that checks Java source code against a coding standard, automatically.</p>

      <div className="stats">
        <div className="stat"><b>2001</b><span>first commit</span></div>
        <div className="stat"><b>{codebase.files.length}</b><span>main source files</span></div>
        <div className="stat"><b>{checks}</b><span>Check classes</span></div>
        <div className="stat"><b>{Object.keys(byPkg).length}</b><span>packages</span></div>
      </div>

      <h2>What it does</h2>
      <p>
        Checkstyle reads <code>.java</code> files <b>without running them</b> and reports places that break rules:
        a missing Javadoc, a brace on the wrong line, a too-long method, an unused import. Every rule is a separate
        <b> Check</b>; you choose which ones to use in an XML configuration. Ready-made configurations ship with it:
        <code>google_checks.xml</code> (Google Java Style) and <code>sun_checks.xml</code> (Sun/OpenJDK conventions).
      </p>
      <p>
        It runs from the command line, from Maven and Gradle plugins, in CI, and inside IntelliJ IDEA and Eclipse
        through plugins, so a whole team gets the same feedback on every change.
      </p>
      <pre><code>{`java -jar checkstyle-all.jar -c /google_checks.xml MyFile.java
[WARN] MyFile.java:12:5: Missing a Javadoc comment. [MissingJavadocMethod]`}</code></pre>

      <h2>How one run works</h2>
      <div className="flow">
        {PIPELINE.map((p, i) => (
          <span key={p.step} style={{ display: 'contents' }}>
            {i > 0 && <span className="arrow">→</span>}
            <span className="step" title={p.text}>{p.step}</span>
          </span>
        ))}
      </div>
      <table>
        <thead><tr><th>Step</th><th>Package</th><th>What happens</th></tr></thead>
        <tbody>
          {PIPELINE.map((p) => <tr key={p.step}><td><b>{p.step}</b></td><td><code>{p.pkg}</code></td><td>{p.text}</td></tr>)}
        </tbody>
      </table>
      <div className="note">
        Javadoc checks take a second route: <code>AbstractJavadocCheck</code> parses the comment text with its own
        grammar (<code>JavadocCommentsLexer.g4 / JavadocCommentsParser.g4</code>) and walks a tree of
        <code> DetailNode</code>s. See it in <a href="#city" onClick={(e) => { e.preventDefault(); go('city'); }}>the 3D codebase</a>.
      </div>

      <h2>Repository layout</h2>
      <pre><code>{`src/main/java/.../checkstyle   engine, api, checks, filters, grammar, xpath, utils, gui
src/main/resources              .g4 grammars, google_checks.xml, sun_checks.xml, messages
src/test/java                   one *CheckTest per check
src/test/resources              Input*.java files with inline "// violation" comments
src/it                          integration tests (Google/Sun style coverage, XPath regressions)
src/xdocs-examples              examples shown on the website
src/site                        checkstyle.org source
config/                         Checkstyle checks itself + PMD, SpotBugs, Error Prone,
                                IntelliJ inspections, PIT mutation testing`}</code></pre>
      <p>
        That last line is why PRs are strict: Checkstyle runs on its own code with almost every check on, and PIT
        fails the build if any changed line is not covered by a test that would notice the change.
      </p>

      <h2>History</h2>
      <table>
        <tbody>{HISTORY.map(([y, t]) => <tr key={y}><td style={{ width: 90 }}><b>{y}</b></td><td>{t}</td></tr>)}</tbody>
      </table>

      <h2>Main people</h2>
      <table>
        <thead><tr><th>Name</th><th>GitHub</th><th>Role</th><th>Commits</th></tr></thead>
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
      <p className="lead">Commit counts from <code>git shortlog</code> of the local clone.</p>

      <h2>Links</h2>
      <ul>
        <li><a href="https://checkstyle.org" target="_blank" rel="noreferrer">checkstyle.org</a></li>
        <li><a href="https://github.com/checkstyle/checkstyle" target="_blank" rel="noreferrer">github.com/checkstyle/checkstyle</a></li>
        <li><a href="https://github.com/checkstyle/checkstyle/wiki/Checkstyle-GSoC-2026-Project-Ideas" target="_blank" rel="noreferrer">GSoC 2026 project ideas</a></li>
        <li><a href="https://checkstyle.org/writingchecks.html" target="_blank" rel="noreferrer">Writing checks guide</a></li>
      </ul>
    </>
  );
}
