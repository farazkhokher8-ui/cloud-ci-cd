import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRelease } from '../site/release.js';

const release = { environment:'preview', revision:'a1b2c3', builtAt:'2026-01-01T00:00:00Z', version:'1.0.0' };
test('valid release metadata is accepted', () => {
  assert.deepEqual(validateRelease(release), release);
});
test('missing or blank release fields are rejected', () => {
  for (const field of Object.keys(release)) {
    assert.throws(() => validateRelease({ ...release, [field]: '' }), /Invalid release field/);
  }
  assert.throws(() => validateRelease(null), /Missing release/);
});
test('invalid build date is rejected', () => {
  assert.throws(() => validateRelease({ ...release, builtAt:'not-a-date' }), /Invalid build timestamp/);
});
