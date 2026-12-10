# Checkstyle Explorer

A site that explains [Checkstyle](https://github.com/checkstyle/checkstyle) and my contributions to it.

**Live:** https://sahityasingh08.github.io/explorer/

## Sections

- **What is Checkstyle**: what it does, how one run flows through the code, history, people
- **Codebase in 3D**: every source file as a page icon grouped in package folders; my PRs highlighted, click to read the code
- **What each file does**: all 503 source files with their purpose, type, options, tests and the PRs that changed them
- **My PRs**: every PR with an explanation, the files changed and GitHub links
- **What I learnt**: notes from `learnings/*.md`, newest first
- **What can improve**: weak spots in Checkstyle with issue links

## Run locally

```bash
npm install
npm run data   # refresh codebase + PR data (needs ~/checkstyle checked out and `gh` logged in)
npm run dev    # http://localhost:5210
```

Locally, files are read straight from your Checkstyle checkout and can be opened in VS Code.
Use a different checkout with `CHECKSTYLE_DIR=/path npm run data`.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/pages.yml`).
The workflow checks out Checkstyle at the commit recorded in `src/data/codebase.json`, so the code shown always matches the data.

Checkstyle source files shown on the site are © the Checkstyle authors, LGPL-2.1.

The Checkstyle logo and favicon (`public/`) belong to the Checkstyle project.
