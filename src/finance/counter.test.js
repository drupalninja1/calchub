import test from 'node:test';
import assert from 'node:assert/strict';
import { counter } from './counter.js';

test('counters ease in both directions and end on the exact formatted result', () => {
  const up = counter('$1,000.00', '$2,000.00');
  assert.equal(up(0), '$1,000.00');
  assert.equal(up(.5), '$1,875.00');
  assert.equal(up(1), '$2,000.00');
  assert.equal(counter('8%', '0%')(.5), '1%');
  assert.equal(counter('CA$100.00', '-CA$100.00')(.5), '-CA$75.00');
  assert.equal(counter('80 kg', '40 kg')(.5), '45 kg');
});

test('unchanged values, dates, times and unit changes stay exact', () => {
  for (const [a,b] of [['$10','$10'],['May 2, 2026','May 3, 2026'],['6:30','7:30'],
    ['10 kg','20 lb'],['2025-03-01','2026-03-01'],['20–25 lb','30–35 lb']]) {
    assert.equal(counter(a,b),null);
  }
});
