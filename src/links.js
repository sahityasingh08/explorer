// Links used across the site. The Discord ones are the same ones Checkstyle's README and GSOC.md use.
export const ME = 'sahityasingh08';
export const REPO = 'checkstyle/checkstyle';
export const GH = 'https://github.com';
export const DISCORD_INVITE = 'https://discord.gg/FsUsYC2ura';
export const DISCORD_CONTRIBUTORS = 'https://discord.com/channels/845645228467159061/1216455699488313554';
export const SITE_REPO = `${GH}/${ME}/explorer`;
export const CS_SITE = 'https://checkstyle.org';
export const docUrl = (page) => `${CS_SITE}/${page}`;

export const issueUrl = (n, repo = REPO) => `${GH}/${repo}/issues/${n}`;
export const q = (query) => `${GH}/${REPO}/issues?q=${encodeURIComponent(query)}`;
