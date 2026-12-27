// Builds src/data/codebase.json and src/data/prs.json.
// Usage: npm run data            (needs ~/checkstyle checked out and `gh` logged in)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO = process.env.CHECKSTYLE_DIR || path.join(os.homedir(), 'checkstyle');
const GH_USER = process.env.GH_USER || 'sahityasingh08';
const SRC_ROOT = 'src/main/java/com/puppycrawl/tools/checkstyle';
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'src', 'data');
fs.mkdirSync(OUT, { recursive: true });

// The deploy checks out checkstyle/checkstyle at the commit recorded below, so stop early
// if that commit isn't there, or if the files being read have local edits.
const git = (...args) => execFileSync('git', ['-C', REPO, ...args]).toString().trim();
function checkCheckout() {
  const stop = (why) => { console.error(`${why}\nSwitch ${REPO} to an up-to-date, clean master and try again.`); process.exit(1); };
  const upstream = git('remote').split('\n')
    .find((r) => /github\.com[:/]checkstyle\/checkstyle(\.git)?\/?$/.test(git('remote', 'get-url', r)));
  if (!upstream) stop('No git remote points at checkstyle/checkstyle.');
  if (!git('for-each-ref', '--contains', 'HEAD', `refs/remotes/${upstream}/`)) stop('The current commit is not in checkstyle/checkstyle, so the deploy could not fetch it.');
  if (git('status', '--porcelain', '--', 'src/main/java', 'src/site/xdoc')) stop('There are uncommitted changes in src/main/java or src/site/xdoc.');
}
checkCheckout();

// ---------- 1. Codebase ----------
function walk(dir, ext = '.java') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p, ext) : p.endsWith(ext) ? [p] : [];
  });
}

const TYPE_DECL = /\/\*\*([\s\S]*?)\*\/\s*(?:\/\/[^\n]*\s*)*(?:@[\w.]+(?:\([^)]*\))?\s*)*((?:public\s+|final\s+|abstract\s+|sealed\s+|non-sealed\s+)*)(class|interface|enum|record|@interface)\s+(\w+)([^{]*)\{/;

function javadocText(raw) {
  return raw
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, ''))
    .filter((l) => !/^@\w+/.test(l.trim()))
    .join(' ')
    .replace(/<pre>[\s\S]*?<\/pre>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{@\w+\s+([^}]*)\}/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#64;/g, '@')
    .replace(/\s+/g, ' ')
    .trim();
}

// Facts about the top-level type: one-line summary, a longer "about", its type, what it extends,
// and for checks/filters the configurable properties (public setters).
function describe(src) {
  const pkgDoc = src.match(/\/\*\*([\s\S]*?)\*\/\s*package\s/);
  const m = src.match(TYPE_DECL) || (pkgDoc && [null, pkgDoc[1], '', 'package docs', '', '']);
  if (!m) return { desc: '', about: '', type: 'class', parent: null, relation: null, props: [] };
  const text = javadocText(m[1]);
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
  const desc = (sentences[0] || '').trim().slice(0, 220);
  let about = '';
  for (const s of sentences.slice(0, 4)) { if ((about + s).length > 520) break; about += s; }
  const mods = m[2];
  const type = m[3] === 'class' && /abstract/.test(mods) ? 'abstract class' : m[3] === '@interface' ? 'annotation' : m[3];
  const ext = m[5].match(/extends\s+([\w.]+)/);
  const impl = m[5].match(/implements\s+([\w.,\s<>]+)/);
  const parent = ext ? ext[1] : impl ? impl[1].split(',')[0].replace(/<.*/, '').trim() : null;
  const relation = ext ? 'extends' : impl ? 'implements' : null;
  const props = [...src.matchAll(/public\s+(?:final\s+)?void\s+set([A-Z]\w*)\s*\(/g)].map((x) => x[1][0].toLowerCase() + x[1].slice(1));
  return { desc, about: about.trim(), type, parent, relation, props: [...new Set(props)].slice(0, 20) };
}

// Doc pages on checkstyle.org, found from the site sources: checks/<group>/<name>.xml, filters/<name>.xml ...
const XDOC = path.join(REPO, 'src/site/xdoc');
const docPages = {};
for (const dir of ['checks', 'filters', 'filefilters']) {
  for (const abs of walk(path.join(XDOC, dir), '.xml')) {
    if (!abs.endsWith('.xml') || abs.endsWith('index.xml')) continue;
    docPages[path.basename(abs, '.xml')] = path.relative(XDOC, abs).replace(/\.xml$/, '.html');
  }
}
const docOf = (name) => docPages[name.replace(/Check$/, '').toLowerCase()] || null;

const root = path.join(REPO, SRC_ROOT);
const files = walk(root).map((abs) => {
  const rel = path.relative(REPO, abs);
  const inner = path.relative(root, abs);
  const parts = inner.split(path.sep);
  const pkg = parts.length === 1 ? '(core)' : parts.slice(0, -1).join('/');
  const src = fs.readFileSync(abs, 'utf8');
  const testRel = rel.replace('src/main/java/', 'src/test/java/').replace(/\.java$/, 'Test.java');
  return {
    path: rel,
    name: parts.at(-1).replace('.java', ''),
    pkg,
    loc: src.split('\n').length,
    ...describe(src),
    test: fs.existsSync(path.join(REPO, testRel)) ? testRel : null,
    doc: docOf(parts.at(-1).replace('.java', '')),
  };
});

const headSha = git('rev-parse', 'HEAD');
const headCommit = git('log', '-1', '--format=%h %ad', '--date=short');
fs.writeFileSync(path.join(OUT, 'codebase.json'), JSON.stringify({ commit: headCommit, sha: headSha, files }, null, 1));
console.log(`codebase: ${files.length} files from ${headCommit}`);

// ---------- 2. PRs ----------
const gh = (args) => JSON.parse(execFileSync('gh', args, { maxBuffer: 64 << 20 }).toString());

const search = gh(['api', `search/issues?q=is:pr+author:${GH_USER}+org:checkstyle&per_page=100`]).items;
// Checkstyle-related repos outside the checkstyle org.
const extra = gh(['api', `search/issues?q=is:pr+is:merged+author:${GH_USER}+repo:apereo/cas+repo:sevntu-checkstyle/sevntu.checkstyle&per_page=20`]).items;

const prs = [];
for (const it of [...search, ...extra]) {
  const repo = it.repository_url.replace(/.*\/repos\//, '');
  const pr = gh(['api', `repos/${repo}/pulls/${it.number}`]);
  if (pr.state === 'closed' && !pr.merged_at) continue; // skip closed-unmerged
  const prFiles = gh(['api', '--paginate', `repos/${repo}/pulls/${it.number}/files?per_page=100`]);
  prs.push({
    repo,
    number: it.number,
    title: it.title,
    url: it.html_url,
    state: pr.merged_at ? 'merged' : 'open',
    created: it.created_at.slice(0, 10),
    merged: pr.merged_at ? pr.merged_at.slice(0, 10) : null,
    additions: pr.additions,
    deletions: pr.deletions,
    files: prFiles.map((f) => ({ path: f.filename, add: f.additions, del: f.deletions })),
  });
  process.stdout.write('.');
}
prs.sort((a, b) => (b.merged || b.created).localeCompare(a.merged || a.created));
fs.writeFileSync(path.join(OUT, 'prs.json'), JSON.stringify({ user: GH_USER, generated: new Date().toISOString().slice(0, 10), prs }, null, 1));
console.log(`\nprs: ${prs.length} (${prs.filter((p) => p.state === 'merged').length} merged)`);
