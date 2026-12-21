import catalog from './catalog.json' with { type: 'json' };
import { fitness } from './fitness.js';
import { pregnancy } from './pregnancy.js';
import { other } from './other.js';
const definitions = { ...fitness, ...pregnancy, ...other };
const icons = { 'Fitness & body composition': '⚖️', 'Energy & nutrition': '🥗', 'Exercise & performance': '🏃', 'Pregnancy & fertility': '🌱', 'Other health tools': '🩺' };
export const healthTools = catalog.map(entry => {
  const definition = definitions[entry.id];
  if (!definition) throw new Error(`Missing health calculator: ${entry.id}`);
  return { ...entry, ...definition, cat: 'Health', health: true, ic: icons[definition.group], desc: definition.modes[0].explanation.replace('U.S.', 'US').split('. ')[0].replace(/\.$/, '') + '.' };
});
export const healthGroups = [...new Set(healthTools.map(tool => tool.group))];
export const healthAliases = { bmi: 'bmi-calculator', bmr: 'bmr-calculator', bf: 'body-fat-calculator', iw: 'ideal-weight-calculator', mac: 'macro-calculator', hr: 'target-heart-rate-calculator', orm: 'one-rep-max-calculator', due: 'due-date-calculator', pace: 'pace-calculator' };
