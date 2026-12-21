import { n, s, mode } from '../finance/schema.js';
export { n, s, t, date, mode, define } from '../finance/schema.js';
export { requireThat, result } from '../finance/math.js';
export const fmt = (value, digits = 1) => new Intl.NumberFormat('en-US', { maximumFractionDigits: digits }).format(value);
export const kg = value => `${fmt(value)} kg (${fmt(value / .45359237)} lb)`;
export const age = n('age', 'Age (years)', 30, 20, 100, { integer: true });
export const sex = s('sex', 'Sex used by the equation', [['Male', 'male'], ['Female', 'female']]);
export const height = n('height', 'Height (cm)', 175, 100, 250, { measure: 'length' });
export const weight = n('weight', 'Weight (kg)', 70, 25, 400, { measure: 'mass' });
export const circumference = (key, label, value) => n(key, `${label} (cm)`, value, 10, 250, { measure: 'length' });
export const activityOptions = [['Sedentary · little exercise', 1.2], ['Light · 1–3 days/week', 1.375], ['Moderate · 3–5 days/week', 1.55], ['Very active · 6–7 days/week', 1.725], ['Extra active · physical work & training', 1.9]];
export const activity = s('activity', 'Activity level', activityOptions, 1.55);
export const bmrFormula = s('formula', 'Metabolic equation', [['Mifflin–St Jeor', 'mifflin'], ['Revised Harris–Benedict', 'harris'], ['Katch–McArdle', 'katch']]);
export const bodyFat = n('bodyFat', 'Measured body fat (%)', 20, 2, 70, { showWhen: v => v.formula === 'katch' });
export const energyFields = [age, sex, height, weight, activity, bmrFormula, bodyFat];
export const bmi = v => v.weight / (v.height / 100) ** 2;
export const bmiCategory = value => value < 18.5 ? 'Underweight range' : value < 25 ? 'Healthy-weight range' : value < 30 ? 'Overweight range' : value < 35 ? 'Obesity range · class 1' : value < 40 ? 'Obesity range · class 2' : 'Obesity range · class 3';
export function bmr(v) {
  if (v.formula === 'katch') return 370 + 21.6 * v.weight * (1 - v.bodyFat / 100);
  if (v.formula === 'harris') return v.sex === 'male' ? 88.362 + 13.397 * v.weight + 4.799 * v.height - 5.677 * v.age : 447.593 + 9.247 * v.weight + 3.098 * v.height - 4.330 * v.age;
  return 10 * v.weight + 6.25 * v.height - 5 * v.age + (v.sex === 'male' ? 5 : -161);
}
export const energyNote = 'Adult, nonpregnant estimates. Energy needs vary with body composition, activity, health, and medication; these values are not a prescribed diet.';
export const bmiNote = 'BMI is a screening measure, not a diagnosis or an individual target. Adult categories do not apply to children or pregnancy and do not distinguish muscle from fat.';
export const cdcBMI = { name: 'CDC · adult BMI categories', url: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html' };
export function unitModes(fields, calculate, explanation, formula, id = '') {
  return ['metric', 'us'].map(units => {
    const unitFields = fields.map(field => {
      if (units === 'metric' || !field.measure) return { ...field };
      const factor = field.measure === 'mass' ? .45359237 : 2.54;
      return { ...field, label: field.label.replace('(kg)', '(lb)').replace('(cm)', '(inches)'), value: Math.round(field.value / factor * 100) / 100, min: field.min / factor, max: field.max / factor };
    });
    return mode(`${id}${units}`, units === 'metric' ? 'Metric units' : 'US units', unitFields, v => {
      const converted = { ...v };
      if (units === 'us') fields.forEach(field => { if (field.measure) converted[field.key] *= field.measure === 'mass' ? .45359237 : 2.54; });
      return calculate(converted);
    }, explanation, formula);
  });
}
export function dataTable(title, headers, rows) { return { title, headers, rows }; }
export function today() {
  const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function day(value) {
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(value), time = Date.parse(`${value}T12:00:00Z`);
  if (!valid || !Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== value) throw new Error('Enter a valid calendar date.');
  return time / 86400000;
}
export const dateString = days => new Date(days * 86400000).toISOString().slice(0, 10);
export const displayDate = days => new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(days * 86400000));
export const dateOffset = offset => dateString(day(today()) + offset);
