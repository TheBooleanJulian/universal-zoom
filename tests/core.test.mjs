// Run: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = read('traditional.html');
const src = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const photos = readFileSync(new URL('../photos.js', import.meta.url), 'utf8');
const { PHOTOS, OBJ, sci, plain, big, realmAt, REALMS, KIND, nearestTo, byId } =
  new Function(photos + src + ';return { PHOTOS, OBJ, sci, plain, big, realmAt, REALMS, KIND, nearestTo, byId }')();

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
  for (let i = 1; i < REALMS.length; i++) assert.ok(REALMS[i][0] > REALMS[i - 1][0]);
  assert.ok(realmAt(REALMS, -36) && realmAt(REALMS, 28));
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

const page = read('index.html'), main = page.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/)[1];
const { SPACE, GROUND, WORLDS } = new Function(['space.js', 'ground.js', 'worlds.js', 'phone.js', 'cell.js', 'water.js'].map(read).join('\n') + ';return { SPACE, GROUND, WORLDS }')();

test('every way in has captions in order, from the edge of the universe to its own end', () => {
  new Function(main); // parses
  const list = (name, next) => new Function('SPACE', 'return ' + main.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\]);\\r?\\n${next}`))[1])(SPACE);
  const trunk = list('TRUNK', 'const LEAF_STOPS'), leaf = list('LEAF_STOPS', 'const TOP');
  const top = +main.match(/TOP = Math\.log\(([^)]+)\)/)[1], split = +main.match(/SPLIT = Math\.log\(([^)]+)\)/)[1];
  assert.deepEqual(Object.keys(WORLDS), ['leaf', 'phone', 'cell', 'water']);
  assert.ok(trunk[0][0] <= top && trunk.at(-1)[0] >= split);
  for (const [k, w] of Object.entries(WORLDS)) {
    const stops = [...trunk, ...(k === 'leaf' ? leaf : [...GROUND.stops, ...w.stops])];
    for (let i = 1; i < stops.length; i++) assert.ok(stops[i][0] < stops[i - 1][0], `${k}: ${stops[i][1]}`);
    for (const s of stops) assert.ok(s[1] && s[2], s[1]);
    assert.ok(stops.at(-1)[0] >= w.end, k);
    assert.ok(page.includes(`data-way="${k}"`) && w.name && w.hint, k);
  }
});

test('each way in hands over from layer to layer without a gap', () => {
  for (const k of ['phone', 'cell', 'water']) {
    const w = WORLDS[k]; assert.ok(w.layers.length >= 2 && w.target.length === 3, k);
    for (const [i, l] of w.layers.entries()) { assert.ok(l.in[0] > l.in[1], k); if (i) assert.ok(l.in[0] < w.layers[i - 1].in[1], k); }
    for (const p of [w.tilt, w.spin]) for (let i = 1; i < p.length; i++) assert.ok(p[i][0] < p[i - 1][0], k);
  }
});

test('the page has its shaders, footer, credits and a link to the traditional view', () => {
  for (const id of ['lib', 'bake', 'grove', 'far', 'scene', 'beadV', 'bead', 'molshade', 'dof', 'acc', 'grade']) assert.ok(page.includes(`<script type="x-shader" id="${id}">`), id);
  for (const p of [page, html, read('credits.html')]) assert.ok(p.includes('Built by TheBooleanJulian'));
  for (const p of [page, html]) assert.ok(p.includes('href="credits.html"'));
  assert.ok(page.includes('href="traditional.html"') && html.includes('href="index.html"'));
  for (const src of ['HYG', '2MASS', '1RWT', '1KX5', 'EOX', 'R. Hurt', 'htwins.net']) assert.ok(read('credits.html').includes(src), src);
  for (const [, f] of page.matchAll(/<script src="([^"]+)"/g)) assert.ok(existsSync(new URL('../' + f, import.meta.url)), f);
});

test('the star, galaxy and DNA data are complete', () => {
  const size = s => Buffer.from(s, 'base64').length;
  const { SKY, NUCLEOSOME } = new Function(read('space-data.js') + read('dna-data.js') + ';return { SKY, NUCLEOSOME }')();
  assert.ok(15462 === size(SKY.stars.m) && 43395 === size(SKY.galaxies.m));
  for (const o of [SKY.stars, SKY.galaxies]) assert.ok(size(o.p) === 4 * size(o.m) && size(o.d) === 2 * size(o.m));
  assert.equal(Buffer.from(SKY.milkyway, 'base64').subarray(8, 12).toString(), 'WEBP');
  const raw = k => new Uint8Array(Buffer.from(NUCLEOSOME[k], 'base64')), type = raw('type'), xyz = new Int16Array(raw('xyz').buffer);
  assert.equal(xyz.length, type.length * 3);
  // the target: a phosphorus atom of the DNA, held by four oxygen atoms about 0.15 nm away
  assert.equal(type[0], 7);
  assert.equal([...type.keys()].filter(i => type[i] === 6 && Math.hypot(xyz[3 * i], xyz[3 * i + 1], xyz[3 * i + 2]) < 175).length, 4);
});

test('the measured protein and the satellite pictures are complete', () => {
  const src = readFileSync(new URL('../earth-data.js', import.meta.url), 'utf8');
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
