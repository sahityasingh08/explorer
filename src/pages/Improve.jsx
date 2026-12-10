import { IDEAS } from '../content.js';
import Linkify from '../components/Linkify.jsx';
import { issueUrl } from '../links.js';

const I = ({ n }) => <a href={issueUrl(n)} target="_blank" rel="noreferrer">#{n}</a>;

const colour = { Available: 'merged', 'Already fixed': 'grey', Taken: 'open' };

export default function Improve() {
  return (
    <>
      <h1>What can improve</h1>
      <p className="lead">Things I think Checkstyle could do better. I went through each of these myself in December 2026, in the code and on the issue tracker.</p>
      <p>
        <b>Available</b> means nobody's working on it yet. <b>Already fixed</b> means the problem is gone and the
        issue just needs closing. <b>Taken</b> means someone else already has a PR for it.
      </p>

      <h2>Issues I looked into</h2>
      <table>
        <thead><tr><th>Issue</th><th>Status</th><th>Package</th><th>What's going on</th></tr></thead>
        <tbody>
          {IDEAS.map((i) => (
            <tr key={i.issue}>
              <td><a href={`https://github.com/checkstyle/checkstyle/issues/${i.issue}`} target="_blank" rel="noreferrer">#{i.issue}</a><br />{i.title}</td>
              <td><span className={'badge ' + colour[i.status]}>{i.status}</span></td>
              <td><code>{i.area}</code></td>
              <td><Linkify text={i.text} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Bigger things I noticed</h2>
      <h3>New Java features keep landing</h3>
      <p>Records, pattern matching, modules, and now <code>///</code> comments. Every Java release adds new syntax,
        and until the checks learn about it they can complain about code that's totally fine. You can see people
        hitting this in <I n={22782} /> and <I n={21299} />.</p>
      <h3>The tree isn't always shaped the way you'd expect</h3>
      <p>Checkstyle turns code into a tree, and for a few constructs the semicolons, braces or comments end up in odd
        places (<I n={950} />, <I n={3151} />). If you're writing a check you just have to know about these cases. Fixing them properly
        would break custom checks people have already written, which is probably why they've been open so long.</p>
      <h3>Indentation is hard</h3>
      <p>It sounds like the simplest check, but it's 42 files, one handler for each kind of statement, and it has
        some of the oldest open bugs (<I n={6024} />, <I n={16246} />, <I n={2829} />).</p>
      <h3>Not enough reviewers</h3>
      <p>By November 2026 there were around 440 open PRs, so the maintainers asked everyone to stop opening new ones
        for a while. Reviewing and testing other people's PRs helps just as much as sending your own.</p>
      <h3>The complexity numbers need a clear definition</h3>
      <p>NPath gives different scores for code that does the same thing (<I n={3974} />). The docs should say exactly how the
        number is worked out, so people know which answer is the "right" one.</p>
    </>
  );
}
