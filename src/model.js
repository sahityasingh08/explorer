import codebase from './data/codebase.json';
import prsData from './data/prs.json';

export const SWEEP = 20; // PRs changing more main files than this count as wide docs/cleanup PRs
export const STATUS_LABEL = { merged: 'Changed by my merged PR', open: 'Changed by my open PR', sweep: 'Touched by a wide PR', base: 'Not touched yet' };

let cached;

// Every main source file with the PRs that changed it and a status: merged / open / sweep / base.
export function fileModel() {
  if (cached) return cached;
  const touch = {};
  for (const p of prsData.prs) {
    if (p.repo !== 'checkstyle/checkstyle') continue;
    const mains = p.files.filter((f) => f.path.startsWith('src/main/java/'));
    for (const f of mains) (touch[f.path] ||= []).push({ ...p, sweep: mains.length > SWEEP });
  }
  const files = codebase.files.map((f) => {
    const prs = touch[f.path] || [];
    const focused = prs.filter((p) => !p.sweep);
    const kind = focused.some((p) => p.state === 'open') ? 'open' : focused.length ? 'merged' : prs.length ? 'sweep' : 'base';
    return { ...f, prs, kind };
  });
  const groups = {};
  for (const f of files) (groups[f.pkg] ||= []).push(f);
  const order = (a, b) => groups[b].length - groups[a].length;
  const names = Object.keys(groups);
  const pkgs = [
    ...names.filter((n) => !n.startsWith('checks')).sort(order),
    ...names.filter((n) => n.startsWith('checks')).sort(order),
  ].map((pkg) => ({ pkg, files: groups[pkg].sort((a, b) => a.name.localeCompare(b.name)), engine: !pkg.startsWith('checks') }));
  cached = { files, pkgs };
  return cached;
}
