// Serve game/ locally for play-testing: node serve.ts, then open http://localhost:8091.
// (Port 8091, not 8080: this machine's XE node already holds 8080.)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const types: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
};
const server = createServer(async (req, res) => {
  try {
    const raw = (req.url ?? '/').split('?')[0];
    const path = raw === '/' || raw === '' ? '/index.html' : raw;
    const body = await readFile(join(here, 'game', path));
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
server.listen(8091, () => console.log('Sunhollow Garden at http://localhost:8091'));
