import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO = process.env.CHECKSTYLE_DIR || path.join(os.homedir(), 'checkstyle');

// GET /api/source?path=src/main/java/... returns that file's text from the local Checkstyle checkout.
// Only files inside the checkout's src/ folder can be read.
function sourceFiles() {
  return {
    name: 'checkstyle-source',
    configureServer(server) {
      server.middlewares.use('/api/source', (req, res) => {
        const rel = new URL(req.url, 'http://x').searchParams.get('path') || '';
        const abs = path.resolve(REPO, rel);
        if (!abs.startsWith(path.join(REPO, 'src') + path.sep) || !fs.existsSync(abs)) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(fs.readFileSync(abs, 'utf8'));
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  // Hosted on GitHub Pages under /explorer/; local dev stays at /.
  base: command === 'build' ? '/explorer/' : '/',
  // Local checkout path, only for the "Open in VS Code" links while running locally.
  define: { __REPO_DIR__: JSON.stringify(command === 'build' ? '' : REPO) },
  plugins: [react(), sourceFiles()],
  server: { port: 5210, strictPort: true },
}));
