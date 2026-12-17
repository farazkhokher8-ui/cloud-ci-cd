export function validateRelease(release) {
  if (!release || typeof release !== 'object') throw new Error('Missing release');
  for (const key of ['environment','revision','builtAt','version']) {
    if (typeof release[key] !== 'string' || !release[key].trim())
      throw new Error('Invalid release field: ' + key);
  }
  if (!Number.isFinite(Date.parse(release.builtAt))) throw new Error('Invalid build timestamp');
  return release;
}
