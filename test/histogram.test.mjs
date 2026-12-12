import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import h from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('the class widths and frequency densities come out of the table', () => {
  const s = h.summarise(h.example);
  assert.deepEqual(s.rows.map((r) => r.width), [10, 10, 20, 20]);
  assert.ok(near(s.rows[0].density, 0.4, 1e-12));
  assert.ok(near(s.rows[1].density, 1, 1e-12));
  assert.ok(near(s.rows[2].density, 0.8, 1e-12));
  assert.ok(near(s.rows[3].density, 0.5, 1e-12));
});

test('the running total reaches 40', () => {
  const s = h.summarise(h.example);
  assert.equal(s.total, 40);
  assert.deepEqual(s.rows.map((r) => r.cumulative), [4, 14, 30, 40]);
});

test('the mean uses the midpoints', () => {
  assert.ok(near(h.summarise(h.example).mean, 28.75, 1e-12));
});

test('the median is read inside its class', () => {
  const s = h.summarise(h.example);
  assert.ok(near(s.median, 27.5, 1e-12));
  assert.deepEqual(s.medianClass, { from: 20, to: 40 });
});

test('the modal class is the tallest bar, not the biggest frequency', () => {
  const s = h.summarise(h.example);
  assert.deepEqual(s.modal, { from: 10, to: 20, density: 1 });
  const widest = s.rows.slice().sort((a, b) => b.f - a.f)[0];
  assert.equal(widest.from, 20, 'the widest class by frequency is 20 to 40, and it is not the mode');
});

test('equal classes keep density in proportion to frequency', () => {
  const s = h.summarise([{ from: 0, to: 5, f: 3 }, { from: 5, to: 10, f: 6 }]);
  assert.ok(near(s.rows[0].density, 0.6, 1e-12));
  assert.ok(near(s.rows[1].density, 1.2, 1e-12));
  assert.ok(near(s.mean, (2.5 * 3 + 7.5 * 6) / 9, 1e-12));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => h.summarise([]), /الجدول فاضي/);
  assert.throws(() => h.summarise([{ from: 10, to: 10, f: 2 }]), /نهاية الفئة لازم تكون أكبر من بدايتها/);
  assert.throws(() => h.summarise([{ from: 0, to: 10, f: -1 }]), /التكرار لازم يكون صفر أو أكبر/);
  assert.throws(() => h.summarise([{ from: 0, to: 10, f: 2 }, { from: 20, to: 30, f: 3 }]), /الفئات لازم تكون متصلة/);
  assert.throws(() => h.frequencyDensity(4, 0), /عرض الفئة لازم يكون أكبر من صفر/);
  assert.throws(() => h.summarise([{ from: 0, to: 10, f: 0 }]), /مجموع التكرارات لازم يكون أكبر من صفر/);
});

test('a zero frequency class is allowed and keeps the table connected', () => {
  const s = h.summarise([{ from: 0, to: 10, f: 5 }, { from: 10, to: 20, f: 0 }, { from: 20, to: 30, f: 5 }]);
  assert.equal(s.total, 10);
  assert.ok(near(s.rows[1].density, 0, 1e-12));
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Histogram);
  assert.ok(near(sandbox.Histogram.frequencyDensity(10, 20), 0.5, 1e-12));
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('Histogram.summarise'));
  assert.ok(pageSource.includes('Histogram.example'));
  assert.ok(!/cumulative \+=/.test(pageSource), 'the page must not do its own running total');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
