import { validateRelease } from './release.js';

const health = document.getElementById('health');
try {
  const response = await fetch('./release.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Unable to fetch release metadata');
  const release = validateRelease(await response.json());
  document.getElementById('environment').textContent = release.environment;
  document.getElementById('revision').textContent = release.revision;
  document.getElementById('built').textContent = release.builtAt;
  document.getElementById('version').textContent = release.version;
  health.textContent = 'Release metadata loaded';
} catch (error) {
  health.textContent = 'Release metadata unavailable';
  health.classList.add('error');
  for (const id of ['environment','revision','built','version']) document.getElementById(id).textContent = 'Unavailable';
  console.error(error);
}
