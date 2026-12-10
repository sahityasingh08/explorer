import { IDEAS } from '../content.js';

const colour = { Free: 'merged', 'Already fixed': 'grey', Taken: 'open' };

export default function Improve() {
  return (
    <>
      <h1>What can improve</h1>
      <p className="lead">Weak spots in Checkstyle, checked against the issue tracker and the current code (Dec 2026).</p>

      <h2>Open problems I verified</h2>
      <table>
        <thead><tr><th>Issue</th><th>Status</th><th>Area</th><th>What is wrong</th></tr></thead>
        <tbody>
          {IDEAS.map((i) => (
            <tr key={i.issue}>
              <td><a href={`https://github.com/checkstyle/checkstyle/issues/${i.issue}`} target="_blank" rel="noreferrer">#{i.issue}</a><br />{i.title}</td>
              <td><span className={'badge ' + colour[i.status]}>{i.status}</span></td>
              <td><code>{i.area}</code></td>
              <td>{i.text}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Bigger themes</h2>
      <h3>1. New Java syntax arrives faster than checks adapt</h3>
      <p>Markdown Javadoc (<code>///</code>, JEP 467), module declarations, record and pattern features: users hit false positives (#22782, #21299) until checks catch up. Each Java release needs a sweep of every check.</p>
      <h3>2. The AST shape is not always consistent</h3>
      <p>Where SEMI, RCURLY and comments are placed differs by construct (#950, #3151). Every check author has to know the exceptions; fixing them is a breaking change for custom checks.</p>
      <h3>3. Indentation is the hardest check</h3>
      <p>42 files in <code>checks/indentation</code>, many long-open bugs (#6024, #16246, #2829). The 2026 idea list wanted a deep refactor for IDE-formatter compatibility; nobody took it.</p>
      <h3>4. Review capacity</h3>
      <p>In Nov 2026 open PRs reached 440 and new PRs were paused. Most contributions were one-file mechanical changes. Helping with reviews and triage is as valuable as code.</p>
      <h3>5. Metrics need clearer definitions</h3>
      <p>NPathComplexity with nested ternaries (#3974) shows the formula and the "real paths" disagree; docs should state which one Checkstyle implements.</p>

      <h2>Research notes</h2>
      <p>Full drafts and reproductions are in <code>../gsoc-research/</code>.</p>
    </>
  );
}
