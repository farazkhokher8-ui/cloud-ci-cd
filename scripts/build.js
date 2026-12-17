import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { validateRelease } from '../site/release.js';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const source = (process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || 'local').slice(0, 12);
const release = validateRelease({
  environment: process.env.VERCEL_ENV || (process.env.GITHUB_ACTIONS ? 'ci' : 'local'),
  revision: source,
  builtAt: new Date().toISOString(),
  version: pkg.version
});
const output = new URL('../dist/', import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('../site/', import.meta.url), output, { recursive: true });
await writeFile(new URL('release.json', output), JSON.stringify(release, null, 2) + '\n');
console.log('Built website and release metadata in dist/');
