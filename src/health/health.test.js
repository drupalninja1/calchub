import test from 'node:test';
import assert from 'node:assert/strict';
import { healthTools } from './index.js';
import { defaults, validate } from '../finance/schema.js';
import { bmi, bmiCategory, day, dateString } from './common.js';
import { dueDay } from './pregnancy.js';
import { timeSeconds, clockTime } from './fitness.js';
test('health category contains all 28 unique tools', () => assert.equal(new Set(healthTools.map(t => t.id)).size, 28));
for (const tool of healthTools) for (const mode of tool.modes) test(`${tool.id} / ${mode.id} default result`, () => {
 const values = defaults(mode); validate(mode, values); const output = mode.calculate(values);
 assert.ok(output.value); assert.ok(Array.isArray(output.rows)); assert.doesNotMatch(JSON.stringify(output), /NaN|Infinity|undefined/);
});
test('BMI known value and category boundaries', () => { assert.equal(bmi({ weight: 80, height: 200 }), 20); assert.match(bmiCategory(18.5), /Healthy/); assert.match(bmiCategory(25), /Overweight/); assert.match(bmiCategory(30), /class 1/); });
test('pregnancy methods agree on fixed due date across leap year', () => {
 const expected = day('2024-10-07');
 assert.equal(dueDay({ method: 'lmp', lmp: '2024-01-01', cycle: 28 }), expected);
 assert.equal(dueDay({ method: 'conception', conception: '2024-01-15' }), expected);
 assert.equal(dueDay({ method: 'ivf', transfer: '2024-01-20', embryo: 5 }), expected);
 assert.equal(dueDay({ method: 'ultrasound', scan: '2024-02-26', weeks: 8, days: 0 }), expected);
 assert.throws(() => day('2024-02-30')); assert.equal(dateString(day('2024-02-28') + 1), '2024-02-29');
});
test('pace parsing and carry rounding', () => { assert.equal(timeSeconds('1:30:00'), 5400); assert.equal(clockTime(59.9), '1:00'); assert.throws(() => timeSeconds('2:75')); });
test('macro totals validated and grams calculated', () => { const m = healthTools.find(t => t.id === 'macro-calculator').modes[0]; assert.throws(() => m.calculate({ calories: 2000, carbs: 50, protein: 30, fat: 30 })); const out = m.calculate({ calories: 2000, carbs: 50, protein: 20, fat: 30 }); assert.match(out.rows[0][1], /250 g/); assert.match(out.rows[1][1], /100 g/); });
test('GFR creatinine units agree', () => { const m = healthTools.find(t => t.id === 'gfr-calculator').modes[0], v = defaults(m); assert.equal(m.calculate(v).value, m.calculate({ ...v, creatinine: 88.4, unit: 88.4 }).value); assert.match(m.calculate(v).value, /91.7/); });
test('metric and US inputs yield same BMI', () => { const [metric, us] = healthTools.find(t => t.id === 'bmi-calculator').modes; assert.equal(metric.calculate({ height: 175, weight: 70 }).value, us.calculate({ height: 175 / 2.54, weight: 70 / .45359237 }).value); });
