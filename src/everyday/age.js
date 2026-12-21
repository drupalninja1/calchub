import { date, mode } from '../finance/schema.js';
import { result } from '../finance/math.js';
const DAY = 86400000;
export function parseDate(value) {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.slice(0, 4) === '0000') throw new Error('Enter a valid date with a year between 0001 and 9999.');
 const d = new Date(`${value}T00:00:00Z`);
 if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== value) throw new Error('Enter a valid calendar date.');
 return d;
}
function monthAnchor(start, months) {
 const index = start.getUTCFullYear() * 12 + start.getUTCMonth() + months;
 const year = Math.floor(index / 12), month = index % 12;
 const d = new Date(0); d.setUTCFullYear(year, month + 1, 0); d.setUTCHours(0, 0, 0, 0);
 const last = d.getUTCDate(); d.setUTCFullYear(year, month, Math.min(start.getUTCDate(), last)); return d;
}
export function ageInterval(birth, target) {
 const start = parseDate(birth), end = parseDate(target);
 if (end < start) throw new Error('Age at the date of must be on or after the date of birth.');
 let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth();
 if (monthAnchor(start, months) > end) months--;
 const days = Math.round((end - monthAnchor(start, months)) / DAY);
 const totalDays = Math.round((end - start) / DAY);
 return { years: Math.floor(months / 12), months: months % 12, days, totalMonths: months, totalDays };
}
const format = value => new Intl.NumberFormat('en-US').format(value);
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const ageTool = {
 id: 'age-calculator', name: 'Age Calculator', cat: 'Everyday', detailed: true, group: 'Dates & time', ic: '🎂',
 desc: 'Calculate age or the interval between two dates in years, months and days, plus total weeks, days, hours, minutes and seconds.',
 modes: [mode('age', 'Age between dates', [date('birth', 'Date of birth', '2000-01-01'), date('target', 'Age at the date of', localToday())], v => {
 const a = ageInterval(v.birth, v.target);
 return result('Age at the selected date', `${a.years} years, ${a.months} months, ${a.days} days`, [
 ['In months', `${format(a.totalMonths)} months, ${a.days} days`],
 ['In weeks', `${format(Math.floor(a.totalDays / 7))} weeks, ${a.totalDays % 7} days`],
 ['Total days', format(a.totalDays)], ['Total hours', format(a.totalDays * 24)], ['Total minutes', format(a.totalDays * 1440)], ['Total seconds', format(a.totalDays * 86400)]
 ], { notes: ['Hours, minutes and seconds are equivalents of whole calendar days (24 hours per day), not a live clock or a measurement using birth time. The starting date is excluded; equal dates give zero.', 'Month-end convention: keep the original day number where possible; otherwise use the last day of the target month. February 29 anniversaries use February 28 in non-leap years. Legal age rules may differ.'] });
 }, 'Enter a birth date or any starting date, then choose the date at which to measure the interval. Age is counted from zero using completed calendar years and months. Leap days are included in the total-day count. For example, February 28 to March 31 is one month and three days, rather than treating both month ends as one month.', 'Find completed calendar months using the starting day as the anchor, clamped to the last day of shorter months. Split months into years and remaining months, then count remaining days. Total weeks = whole days ÷ 7; hours = days × 24; minutes = days × 1,440; seconds = days × 86,400.')]
};
export const everydayTools = [ageTool];
