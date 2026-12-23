import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const resources = new Map([
  ['/', ['demo/index.html', 'text/html']],
  ['/demo/style.css', ['demo/style.css', 'text/css']],
  ['/demo/main.mjs', ['demo/main.mjs', 'text/javascript']],
  ['/demo/fixture.mjs', ['demo/fixture.mjs', 'text/javascript']],
  ['/src/reader-window.mjs', ['src/reader-window.mjs', 'text/javascript']],
  ['/src/load-reader-window.mjs', ['src/load-reader-window.mjs', 'text/javascript']],
]);
const port = Number(process.env.TAHA_DEMO_PORT ?? '4173');
if (!Number.isSafeInteger(port) || port < 1 || port > 65535) throw new RangeError('TAHA_DEMO_PORT must be 1 to 65535');
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
createServer(async (request, response) => {
  const path = new URL(request.url, 'http://127.0.0.1').pathname;
  const resource = resources.get(path);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { ...headers, Allow: 'GET, HEAD' }); response.end(); return;
  }
  if (!resource) { response.writeHead(404, headers); response.end(); return; }
  try {
    const [file, contentType] = resource;
    const body = await readFile(new URL(file, root));
    response.writeHead(200, { ...headers, 'Content-Type': `${contentType}; charset=utf-8`,
      'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'" });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(500, headers); response.end();
  }
}).listen(port, '127.0.0.1', () => console.log(`Reader lab: http://127.0.0.1:${port}`));
