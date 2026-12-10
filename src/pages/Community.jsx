import { useEffect, useState } from 'react';
import { CS_SITE, DISCORD_CONTRIBUTORS, DISCORD_INVITE, GH, ME, REPO, q } from '../links.js';
import { ChatIcon, GitHubIcon, GlobeIcon } from '../components/Icons.jsx';

const ext = { target: '_blank', rel: 'noreferrer' };

// Live numbers from GitHub's public API. If the request fails the cards just don't show numbers.
function useRepoStats() {
  const [s, setS] = useState(null);
  useEffect(() => {
    fetch(`https://api.github.com/repos/${REPO}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setS({ stars: d.stargazers_count, forks: d.forks_count, issues: d.open_issues_count }))
      .catch(() => {});
  }, []);
  return s;
}

function LinkCard({ href, title, children }) {
  return (
    <a className="linkcard" href={href} {...ext}>
      <b>{title} <span className="arr">↗</span></b>
      <span>{children}</span>
    </a>
  );
}

export default function Community() {
  const stats = useRepoStats();
  const n = (x) => (x == null ? '' : x.toLocaleString());

  return (
    <>
      <h1>Community</h1>
      <p className="lead">The official site, where the Checkstyle people actually hang out, and the GitHub pages I end up opening every day.</p>

      <section className="hero site">
        <div className="hero-icon"><img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" width="34" height="34" /></div>
        <div className="hero-body">
          <div className="eyebrow">Official website</div>
          <h2>checkstyle.org</h2>
          <p>
            The real docs. Every check has its own page there with all its properties and examples, so whenever this
            site shows a check you'll find a link straight to its page.
          </p>
          <div className="actions">
            <a className="btn primary" href={CS_SITE} {...ext}><GlobeIcon size={16} /> Open checkstyle.org</a>
            <a className="btn" href={`${CS_SITE}/checks.html`} {...ext}>All checks</a>
          </div>
        </div>
      </section>

      <section className="hero discord">
        <div className="hero-icon"><ChatIcon size={30} /></div>
        <div className="hero-body">
          <div className="eyebrow">Discord</div>
          <h2>Checkstyle on Discord</h2>
          <p>
            This is where contributors talk. Maintainers post announcements here (the PR pause in November 2026 was
            posted in this server), and it's the quickest place to ask if you're stuck on CI or not sure an issue is
            free. Be patient, everyone's a volunteer.
          </p>
          <div className="actions">
            <a className="btn primary" href={DISCORD_INVITE} {...ext}><ChatIcon size={16} /> Join the server</a>
            <a className="btn" href={DISCORD_CONTRIBUTORS} {...ext}>Open the contributors chat</a>
          </div>
          <p className="muted small">The second link only works once you've joined.</p>
        </div>
      </section>

      <section className="hero github">
        <div className="hero-icon"><GitHubIcon size={30} /></div>
        <div className="hero-body">
          <div className="eyebrow">GitHub</div>
          <h2>checkstyle/checkstyle</h2>
          <p>All the code, issues and PRs live here. The GSoC ideas are on the wiki.</p>
          {stats && (
            <div className="ghstats">
              <a href={`${GH}/${REPO}/stargazers`} {...ext}><b>{n(stats.stars)}</b> stars</a>
              <a href={`${GH}/${REPO}/forks`} {...ext}><b>{n(stats.forks)}</b> forks</a>
              <a href={`${GH}/${REPO}/issues`} {...ext}><b>{n(stats.issues)}</b> open issues and PRs</a>
            </div>
          )}
          <div className="actions">
            <a className="btn primary" href={`${GH}/${REPO}`} {...ext}><GitHubIcon size={16} /> Open the repo</a>
            <a className="btn" href={`${GH}/checkstyle`} {...ext}>All Checkstyle repos</a>
          </div>
        </div>
      </section>

      <h2>On checkstyle.org</h2>
      <div className="linkgrid">
        <LinkCard href={`${CS_SITE}/checks.html`} title="All checks">Every check in one list, grouped like the packages here.</LinkCard>
        <LinkCard href={`${CS_SITE}/config.html`} title="Configuration">How the XML config file works.</LinkCard>
        <LinkCard href={`${CS_SITE}/cmdline.html`} title="Command line">Running Checkstyle by hand.</LinkCard>
        <LinkCard href={`${CS_SITE}/google_style.html`} title="Google style">Which checks cover which rule of Google's guide.</LinkCard>
        <LinkCard href={`${CS_SITE}/sun_style.html`} title="Sun style">Same thing for Sun's conventions.</LinkCard>
        <LinkCard href={`${CS_SITE}/filters/index.html`} title="Filters">Ways to suppress violations.</LinkCard>
        <LinkCard href={`${CS_SITE}/releasenotes.html`} title="Release notes">What changed in each version. My PRs show up here.</LinkCard>
        <LinkCard href={`${CS_SITE}/checks/coding/finalpatternvariable.html`} title="My check: FinalPatternVariable">Its page on the official site.</LinkCard>
        <LinkCard href={`${CS_SITE}/checks/javadoc/inappropriatejavadocblocktagsonfield.html`} title="My check: InappropriateJavadocBlockTagsOnField">Its page on the official site.</LinkCard>
      </div>

      <h2>Finding something to work on</h2>
      <div className="linkgrid">
        <LinkCard href={q('is:issue is:open label:approved')} title="Approved issues">Issues the maintainers have agreed should be done. Start here.</LinkCard>
        <LinkCard href={q('is:issue is:open label:"good first issue"')} title="Good first issues">Smaller ones picked out for new people.</LinkCard>
        <LinkCard href={q('is:issue is:open label:easy')} title="Easy issues">Also small, labelled "easy".</LinkCard>
        <LinkCard href={`${GH}/${REPO}/wiki`} title="Wiki and GSoC ideas">Project ideas for GSoC and older docs.</LinkCard>
      </div>

      <h2>Contributing</h2>
      <div className="linkgrid">
        <LinkCard href={`${GH}/${REPO}/blob/master/.github/CONTRIBUTING.md`} title="CONTRIBUTING.md">The rules for PRs. Worth reading twice.</LinkCard>
        <LinkCard href={`${GH}/${REPO}/blob/master/.github/GSOC.md`} title="GSOC.md">What they expect from GSoC applicants.</LinkCard>
        <LinkCard href="https://checkstyle.org/beginning_development.html" title="Beginning development">Setting up the project locally.</LinkCard>
        <LinkCard href="https://checkstyle.org/writingchecks.html" title="Writing checks">How a check is put together.</LinkCard>
      </div>

      <h2>My stuff</h2>
      <div className="linkgrid">
        <LinkCard href={`${GH}/pulls?q=${encodeURIComponent(`is:pr author:${ME} org:checkstyle`)}`} title="My PRs on GitHub">Everything I've opened in the Checkstyle org.</LinkCard>
        <LinkCard href={`${GH}/${ME}`} title="My GitHub profile">{ME}</LinkCard>
        <LinkCard href={`${GH}/${ME}/explorer`} title="This site's code">The repo this site is built from.</LinkCard>
      </div>

      <h2>Other places to ask</h2>
      <div className="linkgrid">
        <LinkCard href={`${GH}/${REPO}/discussions`} title="GitHub Discussions">Best for questions about using or configuring Checkstyle.</LinkCard>
        <LinkCard href="https://stackoverflow.com/questions/tagged/checkstyle" title="Stack Overflow">The checkstyle tag.</LinkCard>
        <LinkCard href="https://groups.google.com/forum/#!forum/checkstyle" title="Google Group">The old mailing list. Replies can be slow.</LinkCard>
        <LinkCard href="https://checkstyle.org" title="checkstyle.org">The docs for every check.</LinkCard>
      </div>
    </>
  );
}
