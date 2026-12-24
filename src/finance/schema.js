export const n = (key, label, value, min = 0, max = 1e12, extra = {}) => ({ key, label, value, type: 'number', min, max, ...(label.includes('($') ? {currency:'USD'} : {}), ...extra });
export const s = (key, label, options, value = options[0][1]) => ({ key, label, value, type: 'select', options });
export const t = (key, label, value, hint = '') => ({ key, label, value, type: 'textarea', hint });
export const date = (key, label, value) => ({ key, label, value, type: 'date' });
export const rateField = n('rate', 'Annual interest rate (%)', 6, 0, 100);
export const yearsField = n('years', 'Term (years)', 10, 1 / 12, 100);
export const compoundField = s('compound', 'Compounding', [['Annually', 1], ['Semiannually', 2], ['Quarterly', 4], ['Monthly', 12], ['Semimonthly', 24], ['Biweekly', 26], ['Weekly', 52], ['Daily', 365], ['Continuously', 0]], 12);
export const frequencyField = s('frequency', 'Payments per year', [['Monthly', 12], ['Biweekly', 26], ['Weekly', 52], ['Quarterly', 4], ['Semiannually', 2], ['Annually', 1]], 12);
export const timingField = s('due', 'Payment / contribution timing', [['End of period', 'end'], ['Beginning of period', 'beginning']]);
export const yesno = (key, label, value = 'yes') => s(key, label, [['Yes', 'yes'], ['No', 'no']], value);
export function mode(id, name, fields, calculate, explanation, formula) { return { id, name, fields, calculate, explanation, formula }; }
export function define(group, modes, extra = {}) { return { group, modes, ...extra }; }
export function defaults(mode) { return Object.fromEntries(mode.fields.map(field => [field.key, field.value])); }
export function validate(mode, values) {
  for (const field of mode.fields) {
    if (field.showWhen && !field.showWhen(values)) continue;
    const value = values[field.key];
    if (value == null || !String(value).trim()) throw new Error('Enter a valid '+field.label.toLowerCase()+'.');
    if (field.type === 'select' && !field.options.some(([, option])=>String(option)===String(value)))
      throw new Error('Select a valid '+field.label.toLowerCase()+'.');
    if (field.type === 'date') {
      const day = new Date(value+'T00:00:00Z');
      if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10)!==value || value.startsWith('0000'))
        throw new Error('Enter a valid calendar date for '+field.label+'.');
    }
    if (field.type === 'number') {
      if (value === '' || !Number.isFinite(Number(value))) throw new Error(`Enter a valid ${field.label.toLowerCase()}.`);
      if (Number(value) < field.min || Number(value) > field.max) throw new Error(`${field.label} must be between ${field.min} and ${field.max}.`);
      if (field.integer && !Number.isInteger(Number(value))) throw new Error(`${field.label} must be a whole number.`);
    }
  }
}
