// Run: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const photos = readFileSync(new URL('../photos.js', import.meta.url), 'utf8');
const { PHOTOS, OBJ, sci, plain, big, realmAt, REALMS, CHIP_REALMS, KIND, nearestTo, byId } =
  new Function(photos + src + ';return { PHOTOS, OBJ, sci, plain, big, realmAt, REALMS, CHIP_REALMS, KIND, nearestTo, byId }')();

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

test('every photo belongs to an object, has its file and is fully credited', () => {
  const free = /^(CC0|CC BY(-SA)? \d\.\d( \w+)?|Public domain|free to use with credit)$/;
  for (const [id, p] of Object.entries(PHOTOS)) {
    assert.ok(byId[id], `${id} is not an object`);
    assert.ok(existsSync(new URL(`../img/${id}.webp`, import.meta.url)), `${id} has no image`);
    assert.ok(p.span > 0 && p.room >= .5 && p.owner && p.title && p.kind, id);
    assert.match(p.licence, free, id);
    if (p.licence.startsWith('CC')) assert.match(p.licenceUrl, /^https:\/\/creativecommons\.org\//, id);
    assert.match(p.source, /^https:\/\/commons\.wikimedia\.org\//, id);
  }
  assert.equal(readdirSync(new URL('../img', import.meta.url)).filter(f => f.endsWith('.webp')).length, Object.keys(PHOTOS).length);
});

test('the leaf dive has captions in order, inside its zoom range, and one scene per shader', () => {
  const leaf = readFileSync(new URL('../leaf.html', import.meta.url), 'utf8');
  const script = leaf.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
  new Function(script); // parses
  const STOPS = new Function('return ' + script.match(/const STOPS = (\[[\s\S]*?\]);\r?\nconst TOP/)[1])();
  const [top, end] = ['TOP', 'END'].map(n => +script.match(new RegExp(n + ' = Math\\.log\\(([^)]+)\\)'))[1]);
  assert.ok(STOPS[0][0] <= top && STOPS.at(-1)[0] >= end);
  for (let i = 1; i < STOPS.length; i++) assert.ok(STOPS[i][0] < STOPS[i - 1][0]);
  for (const id of ['lib', 'bake', 'grove', 'far', 'scene', 'beadV', 'bead', 'molshade', 'dof', 'acc', 'grade']) assert.ok(leaf.includes(`<script type="x-shader" id="${id}">`), id);
});

test('the measured protein and the satellite pictures are complete', () => {
  const src = readFileSync(new URL('../leaf-data.js', import.meta.url), 'utf8');
  const { EARTH, LHC } = new Function(src + '; return { EARTH, LHC };')();
  for (const k of ['globe', 'clouds', 'l0', 'l1', 'l2', 'l3', 'l4', 'l5']) assert.equal(Buffer.from(EARTH[k], 'base64').subarray(8, 12).toString(), 'WEBP', k);
  const raw = k => new Uint8Array(Buffer.from(LHC[k], 'base64')), type = raw('type'), xyz = new Int16Array(raw('xyz').buffer), part = new Uint16Array(raw('part').buffer);
  assert.equal(xyz.length, type.length * 3); assert.equal(part.length, type.length);
  assert.equal(type.filter(t => t === 7).length, 42, '14 chlorophylls in each of 3 chains');
  // the target: a magnesium atom held by four nitrogen atoms about 0.2 nm away
  assert.equal(type[0], 7);
  const near = [...type.keys()].filter(i => i && i < LHC.hero && type[i] === 5 && Math.hypot(...[0, 1, 2].map(k => xyz[3 * i + k] - xyz[k])) < 230);
  assert.equal(near.length, 4);
});
