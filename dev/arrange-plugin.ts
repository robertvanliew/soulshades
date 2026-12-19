import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

/* Dev server only: adds the arrange tool (dev/arrange.js) to every page and
   saves what is moved to .arrange/layout.json. `apply: 'serve'` keeps all of
   it out of the production build. */
export function arrange(): Plugin {
  const file = path.resolve(__dirname, '../.arrange/layout.json');
  return {
    name: 'arrange',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__arrange', (req, res) => {
        res.setHeader('Cache-Control', 'no-store');
        const { origin, host } = req.headers;
        if (origin && new URL(origin).host !== host) { res.statusCode = 403; return res.end(); }
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          return res.end(fs.existsSync(file) ? fs.readFileSync(file) : '{}');
        }
        if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) { res.statusCode = 405; return res.end(); }
        let body = '';
        req.on('data', d => { body += d; if (body.length > 2e6) req.destroy(); });
        req.on('end', () => {
          try {
            const { key, value } = JSON.parse(body) as { key: string; value: unknown };
            const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, unknown> : {};
            if (value) all[key] = value; else delete all[key];
            fs.mkdirSync(path.dirname(file), { recursive: true });
            fs.writeFileSync(file, JSON.stringify(all, null, 2));
            res.end('ok');
          } catch { res.statusCode = 400; res.end(); }
        });
      });
    },
    transformIndexHtml: () => [{ tag: 'script', attrs: { type: 'module', src: '/dev/arrange.js' }, injectTo: 'body' }],
  };
}
