import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { validateRelease } from '../site/release.js';

const files = new Map([
  ['/', 'index.html'], ['/style.css', 'style.css'], ['/app.js', 'app.js'],
  ['/release.js', 'release.js'], ['/release.json', 'release.json']
]);
const server = createServer(async (req, res) => {
  if (!files.has(req.url)) { res.writeHead(404).end(); return; }
  try {
    res.end(await readFile(new URL('../dist/' + files.get(req.url), import.meta.url)));
  } catch { res.writeHead(500).end(); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
try {
  const base = 'http://127.0.0.1:' + server.address().port;
  for (const path of files.keys()) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200, path + ' must respond with HTTP 200');
    if (path === '/') assert.match(await res.text(), /From code to cloud/);
    else if (path === '/release.json') validateRelease(await res.json());
  }
  console.log('Smoke test passed: page, assets and release metadata served successfully.');
} finally {
  await new Promise(resolve => server.close(resolve));
}
