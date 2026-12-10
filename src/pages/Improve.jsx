import { IDEAS } from '../content.js';

const colour = { Available: 'merged', 'Already fixed': 'grey', Taken: 'open' };

export default function Improve() {
  return (
    <>
      <h1>What can improve</h1>
      <p className="lead">Places where Checkstyle could be better. I checked each one against the real code and the
        issue list in December 2026.</p>
      <p>An <b>issue</b> is a reported problem or idea on GitHub. <b>Available</b> means nobody is working on it yet,
        <b> Already fixed</b> means it only needs closing, and <b>Taken</b> means someone else is on it.</p>

      <h2>Specific issues I looked into</h2>
      <table>
        <thead><tr><th>Issue</th><th>Status</th><th>Folder</th><th>What's wrong, simply</th></tr></thead>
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

      <h2>The bigger picture</h2>
      <h3>1. Java keeps changing, and rules must catch up</h3>
      <p>Every new Java version adds new ways to write code (records, pattern matching, /// comments, modules). Until the
        rules learn them, they can complain about perfectly good code. Users report this, for example #22782 and #21299.</p>
      <h3>2. The code tree isn't always the same shape</h3>
      <p>Checkstyle turns code into a tree. For a few kinds of code, small pieces like semicolons or comments end up in
        an unexpected place (#950, #3151). Anyone writing a rule has to remember these exceptions, and fixing them could
        break rules other people have written.</p>
      <h3>3. Indentation is the hardest rule</h3>
      <p>Checking spaces at the start of lines sounds easy but needs 42 files, one for each kind of code. It has many
        bugs that have been open for a long time (#6024, #16246, #2829).</p>
      <h3>4. Too few reviewers</h3>
      <p>In November 2026 there were 440 open PRs waiting, so maintainers paused new ones. Helping by testing and
        reviewing other people's PRs is as useful as writing code.</p>
      <h3>5. Complexity scores need clearer rules</h3>
      <p>The NPath score gives different numbers for code that does the same thing (#3974). The docs should say
        exactly how the number is calculated.</p>
    </>
  );
}
