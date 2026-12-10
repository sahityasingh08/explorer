# Checkstyle Explorer

I built this to help me learn [Checkstyle](https://github.com/checkstyle/checkstyle) and to keep track of what I've done in it.

**Live:** https://sahityasingh08.github.io/explorer/

## Sections

- **What is Checkstyle**: what it is, what happens during a run, a bit of history and the people involved
- **Codebase in 3D**: every source file laid out by package, with the ones I've worked on in yellow. Double-click one to read it.
- **What each file does**: all 503 files with a short description, what they extend, their test and my PRs
- **My PRs**: everything I've sent, with a note on each
- **What I learnt**: my notes, from `learnings/*.md`
- **What can improve**: issues I dug into and things I think could be better

## Run locally

```bash
npm install
npm run data   # refresh codebase + PR data (needs ~/checkstyle checked out and `gh` logged in)
npm run dev    # http://localhost:5210
```

When it runs locally it reads files from `~/checkstyle` and can open them in VS Code. Set `CHECKSTYLE_DIR` if your clone is somewhere else.

## Deploy

Pushing to `main` rebuilds the site and puts it on GitHub Pages. The workflow pulls Checkstyle at the same commit the data came from, so the code you see matches.

The Checkstyle source shown on the site is © the Checkstyle authors, under LGPL-2.1.

The logo and favicon in `public/` belong to the Checkstyle project.
