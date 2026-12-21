import test from 'node:test';
import assert from 'node:assert/strict';
import { financialTools } from './index.js';
import { defaults, validate } from './schema.js';
import { amortize, payment, futureValue, growth, periodicRate, irr, npv } from './math.js';
import { federalTax } from './everyday.js';

function close(actual, expected, tolerance = .01) { assert.ok(Math.abs(actual - expected) < tolerance, `${actual} differs from ${expected}`); }
function finiteValues(value) {
  if (typeof value === 'number') assert.ok(Number.isFinite(value));
  else if (typeof value === 'string') assert.doesNotMatch(value, /NaN|Infinity|undefined/);
  else if (value && typeof value === 'object') Object.values(value).forEach(finiteValues);
}
const tool = id => financialTools.find(item => item.id === id);
test('all 75 sitemap financial entries have independent routes and implementations', () => {
  assert.equal(financialTools.length, 75);
  assert.equal(new Set(financialTools.map(item => item.id)).size, 75);
  assert.equal(financialTools.filter(item => item.directory).length, 1);
  assert.equal(tool('real-estate-calculator').directory, true);
  for (const item of financialTools) assert.ok(item.directory || item.modes.length > 0);
});
for (const calculator of financialTools) for (const m of calculator.modes) {
  test(`${calculator.id}: ${m.id} produces finite results`, () => {
    const values = defaults(m); validate(m, values);
    assert.equal(new Set(m.fields.map(field => field.key)).size, m.fields.length);
    const output = m.calculate(values);
    assert.ok(output.label && String(output.value).length);
    assert.ok(Array.isArray(output.rows)); finiteValues(output);
  });
}
test('monthly loan reproduces reference payment examples', () => {
  close(payment(200000, .06 / 12, 180), 1687.71);
  close(payment(320000, .07125 / 12, 360), 2155.90);
  close(payment(40000, .05 / 12, 60), 754.85);
});
test('zero-interest loan and capped final payment reconcile exactly', () => {
  const a = amortize({ principal: 1200, rate: 0, periods: 12 });
  close(a.payment, 100); close(a.interest, 0); close(a.paid, 1200);
  const b = amortize({ principal: 1000, rate: 0, periods: 12, pay: 300 });
  assert.equal(b.periods, 4); close(b.rows.at(-1).payment, 100); close(b.rows.at(-1).balance, 0);
});
test('amortization conserves principal, reconciles payments, and rewards extra payments', () => {
  const base = amortize({ principal: 200000, rate: .06 / 12, periods: 360 });
  const extra = amortize({ principal: 200000, rate: .06 / 12, periods: 360, extra: 200 });
  close(base.rows.reduce((s, r) => s + r.principal, 0), 200000);
  close(base.paid, base.principal + base.interest);
  assert.ok(extra.periods < base.periods && extra.interest < base.interest);
  assert.throws(() => amortize({ principal: 1000, rate: .02, periods: 12, pay: 10 }), /cover interest/);
});
test('Canadian mortgage converts semiannual interest correctly', () => {
  close(periodicRate(6, 2, 12), (1.03 ** (1 / 6)) - 1, 1e-12);
});
test('compound interest, zero rates and beginning deposits are correct', () => {
  close(futureValue(1000, 0, .1, 2), 1210);
  close(futureValue(1000, 100, 0, 12), 2200);
  close(growth({ principal: 1000, monthly: 100, rate: 0, years: 1 }).balance, 2200);
  const a = growth({ principal: 0, monthly: 100, rate: 12, years: 1, due: 'end' });
  const b = growth({ principal: 0, monthly: 100, rate: 12, years: 1, due: 'beginning' });
  close(b.balance, a.balance * 1.01);
});
test('IRR satisfies NPV and detects invalid cash flows', () => {
  const flows = [-1000, 600, 600];
  const rate = irr(flows)[0]; close(rate, .1306623863, 1e-8); close(npv(flows, rate), 0, 1e-6);
  assert.throws(() => irr([100, 200]), /negative/);
});
test('2026 federal tax matches IRS bracket boundaries and standard deduction', () => {
  close(federalTax(16100).tax, 0);
  close(federalTax(16100 + 12400).tax, 1240);
  close(federalTax(16100 + 50400).tax, 5800);
  close(federalTax(32200 + 100800, 'joint').tax, 11600);
  close(federalTax(0, 'single', 0, 0, 20000).tax, 0);
});
test('RMD uses published factor and future starting ages', () => {
  const m = tool('rmd-calculator').modes[0];
  assert.equal(m.calculate({ birth: 1953, year: 2026, principal: 265000 }).value, '$10,000.00');
  assert.equal(m.calculate({ birth: 1960, year: 2034, principal: 265000 }).value, '$0.00');
});
test('stacked discounts multiply and VAT round-trips', () => {
  assert.equal(tool('percent-off-calculator').modes[0].calculate({ price: 279, first: 20, second: 15, third: 0 }).value, '$189.72');
  assert.equal(tool('vat-calculator').modes[1].calculate({ amount: 108, rate: 8 }).value, '$100.00');
});
test('input validation rejects empty, out-of-range and fractional whole-number fields', () => {
  const m = tool('auto-loan-calculator').modes[0], v = defaults(m);
  assert.throws(() => validate(m, { ...v, rate: '' }), /valid/);
  assert.throws(() => validate(m, { ...v, rate: -1 }), /between/);
  assert.throws(() => validate(m, { ...v, months: 12.5 }), /whole number/);
});
test('investment length selects the first full month reaching the target', () => {
  const m = tool('investment-calculator').modes.find(m => m.id === 'years');
  const v = { ...defaults(m), principal: 0, monthly: 100, annual: 0, rate: 0, target: 1050 };
  const out = m.calculate(v);
  assert.equal(out.schedule.length, 11);
  close(out.schedule.at(-1).balance, 1100);
});
