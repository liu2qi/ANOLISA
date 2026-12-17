import assert from 'node:assert/strict';
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {findComponentChangelogs} from './lib.mjs';

test('changelog discovery stops at component roots', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'changelog-discovery-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  for (const dir of ['alpha', 'alpha/target/debug', 'beta', 'gamma/nested']) {
    await mkdir(path.join(root, dir), {recursive: true});
  }
  await writeFile(path.join(root, 'CHANGELOG.md'), '# root\n');
  await writeFile(path.join(root, 'alpha/CHANGELOG.md'), '# alpha\n');
  await writeFile(path.join(root, 'alpha/target/debug/CHANGELOG.md'), '# build output\n');
  await writeFile(path.join(root, 'gamma/nested/CHANGELOG.md'), '# nested\n');

  assert.deepEqual(await findComponentChangelogs(root), [
    path.join(root, 'alpha/CHANGELOG.md'),
  ]);
  assert.deepEqual(await findComponentChangelogs(path.join(root, 'missing')), []);
});
