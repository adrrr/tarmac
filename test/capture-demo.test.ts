// The README's pictures as a script. A picture the script does not take is one nobody can take
// again, and it goes on showing the fleet of the day somebody last did it by hand.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SHOTS, fileOf } from '../scripts/capture-demo.ts';

test('the capture script takes every picture the README shows, and no other', () => {
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const shown = [...readme.matchAll(/(?:src|srcset)="docs\/media\/([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(shown.sort(), SHOTS.flatMap((s) => [fileOf(s, 'light'), fileOf(s, 'dark')]).sort());
});
