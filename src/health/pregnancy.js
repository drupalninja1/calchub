import { n, s, date, mode, define, result, requireThat, fmt, weight, height, unitModes, bmi, kg, day, today, dateOffset, displayDate, dataTable } from './common.js';
export const pregnancy = {};
const note = 'Dates are estimates, not confirmation of pregnancy, conception, or paternity. A clinician may revise dating after ultrasound. Cycle predictions must not be used as contraception.';
const lmp = date('lmp', 'First day of last period', dateOffset(-56));
const cycle = n('cycle', 'Average cycle length (days)', 28, 21, 45, { integer: true });
export function dueDay(v) {
  if (v.method === 'due') return day(v.due);
  if (v.method === 'conception') return day(v.conception) + 266;
  if (v.method === 'ultrasound') return day(v.scan) + 280 - v.weeks * 7 - v.days;
  if (v.method === 'ivf') return day(v.transfer) + 266 - v.embryo;
  return day(v.lmp) + 280 + v.cycle - 28;
}
const datingFields = [s('method', 'Calculate using', [['Last menstrual period', 'lmp'], ['Known due date', 'due'], ['Conception date', 'conception'], ['Ultrasound', 'ultrasound'], ['IVF transfer', 'ivf']]), { ...lmp, showWhen: v => v.method === 'lmp' }, { ...cycle, showWhen: v => v.method === 'lmp' }, { ...date('due', 'Known due date', dateOffset(224)), showWhen: v => v.method === 'due' }, { ...date('conception', 'Estimated conception date', dateOffset(-42)), showWhen: v => v.method === 'conception' }, ...[date('scan', 'Ultrasound date', today()), n('weeks', 'Gestational weeks at scan', 8, 0, 42, { integer: true }), n('days', 'Additional gestational days', 0, 0, 6, { integer: true })].map(f => ({ ...f, showWhen: v => v.method === 'ultrasound' })), ...[date('transfer', 'Embryo transfer date', dateOffset(-37)), s('embryo', 'Embryo age at transfer', [['3 days', 3], ['5 days', 5], ['6 days', 6]])].map(f => ({ ...f, showWhen: v => v.method === 'ivf' }))];
for (const id of ['pregnancy', 'due-date', 'pregnancy-conception']) {
  pregnancy[`${id}-calculator`] = define('Pregnancy & fertility', [mode('dates', 'Pregnancy dating', [...datingFields, date('asOf', 'Calculate gestation as of', today())], v => {
    const due = dueDay(v), conception = due - 266, elapsed = Math.round(day(v.asOf) - (due - 280));
    return result(id === 'pregnancy-conception' ? 'Estimated conception date' : 'Estimated due date', displayDate(id === 'pregnancy-conception' ? conception : due), [['Estimated due date', displayDate(due)], ['Estimated conception', displayDate(conception)], ['Gestational age on selected date', elapsed < 0 ? 'Before estimated pregnancy start' : `${Math.floor(elapsed / 7)} weeks, ${elapsed % 7} days`], ['Days until due date', Math.round(due - day(v.asOf))]], { notes: [note], table: dataTable('Estimated pregnancy timeline', ['Milestone', 'Date'], [['Gestational dating starts', due - 280], ['Second trimester · 14 weeks', due - 182], ['Third trimester · 28 weeks', due - 84], ['40 weeks · due date', due]].map(([label, value]) => [label, displayDate(value)])) });
  }, 'Estimate pregnancy dates from a last period, conception, ultrasound gestational age, IVF transfer, or an existing due date.', 'LMP + 280 days + (cycle length − 28). Conception + 266 days. IVF transfer + 266 − embryo age. Ultrasound date + 280 − gestational age in days.')]);
}
for (const id of ['ovulation', 'conception', 'period']) {
  pregnancy[`${id}-calculator`] = define('Pregnancy & fertility', [mode('cycle', 'Cycle calendar', [lmp, cycle, n('duration', 'Period duration (days)', 5, 1, 10, { integer: true })], v => {
    const start = day(v.lmp), ovulation = start + v.cycle - 14;
    return result(id === 'period' ? 'Estimated next period' : 'Estimated ovulation', displayDate(id === 'period' ? start + v.cycle : ovulation), [['Estimated fertile window', `${displayDate(ovulation - 5)} – ${displayDate(ovulation + 1)}`], ['Next period starts', displayDate(start + v.cycle)]], { notes: [note, 'Assumes a regular cycle and an approximately 14-day luteal phase. Actual ovulation can differ substantially.'], table: dataTable('Next six estimated cycles', ['Period starts', 'Period ends', 'Ovulation'], Array.from({ length: 6 }, (_, i) => { const next = start + (i + 1) * v.cycle; return [displayDate(next), displayDate(next + v.duration - 1), displayDate(next + v.cycle - 14)]; })) });
  }, 'Project period dates and a possible fertile window from your average cycle length. Irregular cycles make calendar estimates less reliable.', 'Next period = last period + cycle length. Estimated ovulation = next period − 14 days; fertile window = five days before through one day after.')]);
}
pregnancy['pregnancy-weight-gain-calculator'] = define('Pregnancy & fertility', unitModes([height, { ...weight, label: 'Prepregnancy weight (kg)' }, n('current', 'Current weight (kg)', 75, 25, 400, { measure: 'mass' }), s('babies', 'Pregnancy', [['One baby', 'single'], ['Twins', 'twins']])], v => {
  const index = bmi(v), band = index < 18.5 ? 0 : index < 25 ? 1 : index < 30 ? 2 : 3;
  const [low, high] = (v.babies === 'single' ? [[28, 40], [25, 35], [15, 25], [11, 20]] : [[50, 62], [37, 54], [31, 50], [25, 42]])[band];
  return result('Full-pregnancy guideline gain', `${low}–${high} lb (${fmt(low * .45359237)}–${fmt(high * .45359237)} kg)`, [['Prepregnancy BMI', fmt(index)], ['Weight change so far', kg(v.current - v.weight)]], { notes: ['CDC full-pregnancy reference range, not a week-by-week prescription. Discuss your individual weight trajectory with your prenatal clinician.'] });
}, 'Compare weight change with CDC total pregnancy weight-gain ranges based on prepregnancy BMI and singleton or twin pregnancy.', 'Prepregnancy BMI = kg / metres². Select the corresponding CDC total-gain interval.'), { sources: [{ name: 'CDC · pregnancy weight gain', url: 'https://www.cdc.gov/maternal-infant-health/pregnancy-weight/index.html' }] });
