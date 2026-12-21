import test from 'node:test';
import assert from 'node:assert/strict';
import { tools } from './calculators.js';

test('calculator IDs and field keys are unique', () => {
  assert.equal(new Set(tools.map(tool => tool.id)).size, tools.length);
  for (const tool of tools) {
    assert.equal(new Set(tool.fields.map(([key]) => key)).size, tool.fields.length);
  }
});

for (const tool of tools) {
  test(`${tool.name} renders a result with its default inputs`, () => {
    const values = Object.fromEntries(tool.fields.map(([key, , value]) => [
      key, Array.isArray(value) ? (Array.isArray(value[0]) ? value[0][1] : value[0]) : value,
    ]));
    const result = tool.calc(values);
    assert.equal(typeof result, 'string');
    assert.ok(result.length > 0);
    assert.doesNotMatch(result, /NaN|undefined|Infinity/);
  });
}

test('unit conversion and percentage calculations retain expected results', () => {
  assert.match(tools.find(tool => tool.id === 'conv').calc({ val: 0, u: 'c' }), /32[.,]0000 °F/);
  assert.match(tools.find(tool => tool.id === 'pct').calc({ x: 20, y: 150 }), /30[.,]00/);
});
