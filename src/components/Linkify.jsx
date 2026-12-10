import { issueUrl } from '../links.js';

// Turns "#1234" in plain text into a link to that Checkstyle issue/PR (GitHub redirects PR numbers too).
export default function Linkify({ text, repo }) {
  if (typeof text !== 'string') return text;
  const parts = text.split(/(#\d{3,6})\b/);
  return parts.map((p, i) => (/^#\d+$/.test(p)
    ? <a key={i} href={issueUrl(p.slice(1), repo)} target="_blank" rel="noreferrer">{p}</a>
    : p));
}
