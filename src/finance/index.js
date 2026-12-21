import catalog from './catalog.json' with { type: 'json' };
import { loans } from './loans.js';
import { investments } from './investments.js';
import { retirement } from './retirement.js';
import { everyday } from './everyday.js';
import { property } from './property.js';

const definitions = { ...loans, ...investments, ...retirement, ...everyday, ...property };
const icons = { 'Mortgages & property': '🏠', 'Loans & debt': '💳', 'Investing & savings': '📈', 'Retirement': '🌅', 'Tax & income': '🧾', 'Business & everyday': '💼' };
export const financialTools = catalog.map(entry => {
  const definition = definitions[entry.id];
  if (!definition) throw new Error(`Missing financial calculator: ${entry.id}`);
  return { ...entry, ...definition, cat: 'Finance', ic: icons[definition.group], finance: true, desc: definition.description || definition.modes[0].explanation.split('. ')[0] + '.' };
});
export const financialGroups = [...new Set(financialTools.map(tool => tool.group))];
export const legacyAliases = { loan: 'mortgage-calculator', comp: 'compound-interest-calculator', si: 'simple-interest-calculator', disc: 'discount-calculator', vat: 'vat-calculator', roi: 'roi-calculator', mar: 'margin-calculator', sal: 'salary-calculator', inf: 'inflation-calculator', fv: 'future-value-calculator', cc: 'credit-card-calculator', dti: 'debt-ratio-calculator' };
