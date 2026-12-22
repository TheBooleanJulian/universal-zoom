// Run: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const { OBJ, sci, plain, big, realmAt, REALMS, CHIP_REALMS, KIND, nearestTo, byId } =
  new Function(src + ';return { OBJ, sci, plain, big, realmAt, REALMS, CHIP_REALMS, KIND, nearestTo, byId }')();

test('objects are complete, unique and span Planck length to observable universe', () => {
  assert.equal(new Set(OBJ.map(o => o.id)).size, OBJ.length);
  for (const o of OBJ) assert.ok(o.size > 0 && KIND[o.kind] && o.note && typeof o.draw === 'function', o.id);
  assert.equal(OBJ[0].id, 'planck');
  assert.equal(OBJ.at(-1).id, 'universe');
});

test('no two objects overlap', () => {
  const list = OBJ.filter(o => o.id !== 'universe');
  for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) {
    const a = list[i], b = list[j];
    const d = Math.hypot(a.x * a.size - b.x * b.size, a.y * a.size - b.y * b.size);
    assert.ok(d > a.size * a.room + b.size * b.room, `${a.id} overlaps ${b.id}`);
  }
});

test('sizes read correctly', () => {
  assert.equal(sci(4.8e-8), '4.8 × 10⁻⁸');
  assert.equal(sci(9.99e5), '1.0 × 10⁶');
  assert.equal(plain(1e-9), '1 nanometre');
  assert.equal(plain(1.616e-35), '1 Planck length');
  assert.equal(plain(4.8e-8), '48 nanometres');
  assert.equal(plain(1.3927e9), '1.4 million kilometres');
  assert.equal(plain(8.8e26), '93 billion light-years');
  assert.equal(big(2.3e6), '2.3 million');
});

test('realms cover every zoom level in order', () => {
  for (const list of [REALMS, CHIP_REALMS]) {
    for (let i = 1; i < list.length; i++) assert.ok(list[i][0] > list[i - 1][0]);
    assert.ok(realmAt(list, -36) && realmAt(list, 28));
  }
});

test('nearest object skips the ones being compared', () => {
  assert.notEqual(nearestTo(1.7, [byId.human]).id, 'human');
});
