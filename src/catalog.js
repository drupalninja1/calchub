import { financialTools, legacyAliases } from './finance/index.js';
import { healthTools, healthAliases } from './health/index.js';
import { everydayTools } from './everyday/age.js';
import { tools as original } from './calculators.js';
import { guideFor } from './guides.js';

const shortNames = {
  tax:'sales-tax-tip', pct:'percentage', sd:'standard-deviation', conv:'unit-converter',
  pw:'password-generator', sleep:'sleep', frac:'fraction', quad:'quadratic-formula',
  pyt:'pythagorean-theorem', circ:'circle', lcm:'lcm-gcf', pf:'prime-factorization',
  mmm:'mean-median-mode-range', pnc:'permutation-combination', pow:'exponent-root-log',
  base:'binary-hex-octal', rom:'roman-numerals', slope:'slope-distance', rnd:'random-number-generator',
  dd:'days-between-dates', dow:'day-of-the-week', gpa:'gpa', grade:'final-grade',
  fuel:'fuel-cost', ohm:'ohms-law', elec:'electricity-cost', conc:'concrete', wc:'wind-chill',
  dew:'dew-point', b64:'base64-url-encoder'
};
export const aliases = { ...legacyAliases, ...healthAliases, age: 'age-calculator' };
const legacy = original.filter(t => t.id !== 'age' && (['Math','Everyday'].includes(t.cat) || ['sleep','tax'].includes(t.id)));
export const cards = [...financialTools, ...healthTools, ...everydayTools, ...legacy].map(tool => {
  const { id, name, ic, desc, group } = tool;
  const cat = id === 'sleep' ? 'Everyday' : tool.cat;
  const family = tool.finance ? 'finance' : tool.health ? 'health' : tool.detailed ? 'age' : 'legacy';
  const slug = family === 'legacy' ? shortNames[id] : id;
  if (!slug) throw Error('Missing URL for ' + id);
  const suffix = family === 'legacy' && !/generator|converter|encoder/.test(slug) ? '-calculator' : '';
  const label = id === 'rnd' ? 'Random Number Generator' : id === 'b64' ? 'Base64 & URL Encoder' : suffix && !name.endsWith('Calculator') ? name + ' Calculator' : name;
  return { id, name, label, ic, desc, cat, group, family, directory: !!tool.directory,
    path: '/' + slug + suffix + '.html', intro: guideFor(tool).intro };
});
