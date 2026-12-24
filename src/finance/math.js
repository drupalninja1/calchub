// Pure financial primitives. Rates passed to payment/presentValue are per-period decimals.
export function requireThat(condition, message) { if (!condition) throw new Error(message); }
export const sum = values => values.reduce((total, value) => total + value, 0);
const formats = new Map();
function format(value, currency) {
  if (!Number.isFinite(value)) throw new Error('Result outside the supported range. Check amounts, rates and term.');
  if (!formats.has(currency)) formats.set(currency,new Intl.NumberFormat('en-US',currency
    ? {style:'currency',currency,maximumFractionDigits:2}
    : {maximumFractionDigits:3}));
  return formats.get(currency).format(value === 0 ? 0 : value);
}
export const money = (value, currency = 'USD') => format(Math.abs(value)<.005 ? 0 : value,currency);
export const number = value => format(value);
export const percent = value => `${number(value)}%`;
export function payment(principal, rate, periods, residual = 0, due = false) {
  requireThat(periods > 0 && rate > -1, 'Use a positive term and a valid interest rate.');
  const result = rate === 0 ? (principal - residual) / periods : (principal - residual / (1 + rate) ** periods) * rate / -Math.expm1(-periods * Math.log1p(rate));
  return result / (due ? 1 + rate : 1);
}
export function futureValue(principal, contribution, rate, periods, due = false) {
  const growth = (1 + rate) ** periods;
  return principal * growth + contribution * (rate === 0 ? periods : Math.expm1(periods * Math.log1p(rate)) / rate) * (due ? 1 + rate : 1);
}
export function presentValue(amount, rate, periods) { return amount / (1 + rate) ** periods; }
export function periodicRate(annualPercent, compound = 12, frequency = 12) {
  return compound === 0 ? Math.expm1(annualPercent / 100 / frequency) : Math.expm1(Math.log1p(annualPercent / 100 / compound) * compound / frequency);
}
export function solve(fn, low = 0, high = 100, message = 'No solution exists within the supported range.') {
  let a = fn(low), b = fn(high);
  requireThat(Number.isFinite(a) && Number.isFinite(b) && a * b <= 0, message);
  if (Math.abs(a) < 1e-10) return low;
  if (Math.abs(b) < 1e-10) return high;
  for (let i = 0; i < 180; i++) {
    const mid = (low + high) / 2, c = fn(mid);
    if (Math.abs(c) < 1e-9) return mid;
    if (Math.sign(c) === Math.sign(a)) { low = mid; a = c; } else high = mid;
  }
  return (low + high) / 2;
}
export function payoffPeriods(principal, rate, pay) {
  requireThat(pay > 0 && pay > principal * rate, 'Payment must exceed the interest charged each period.');
  return rate === 0 ? principal / pay : -Math.log1p(-principal * rate / pay) / Math.log1p(rate);
}
export function amortize({ principal, rate, periods, pay = payment(principal, rate, periods), extra = 0, annualExtra = 0, lump = 0, lumpPeriod = 1, frequency = 12 }) {
  requireThat(principal > 0 && rate >= 0 && pay + extra > principal * rate, 'Loan amount must be positive and payments must cover interest.');
  let balance = principal, interest = 0, paid = 0;
  const rows = [];
  for (let period = 1; balance > 1e-7 && period <= 12000; period++) {
    const charge = balance * rate;
    const amount = Math.min(balance + charge, pay + extra + (period % frequency === 0 ? annualExtra : 0) + (period === lumpPeriod ? lump : 0));
    const capital = amount - charge;
    balance = amount === balance + charge ? 0 : Math.max(0, balance - capital); interest += charge; paid += amount;
    rows.push({ period, payment: amount, interest: charge, principal: capital, balance });
  }
  requireThat(balance < .01, 'Payoff exceeds 1,000 years. Increase your payment.');
  return { rows, interest, paid, periods: rows.length, payment: pay, principal, frequency };
}
export function growth({ principal = 10000, monthly = 0, annual = 0, rate = 6, years = 10, compound = 12, tax = 0, inflation = 0, increase = 0, due = 'end' }) {
  const months = Math.round(years * 12);
  requireThat(months > 0 && months <= 1200, 'Investment term must be between one month and 100 years.');
  const monthlyRate = periodicRate(rate, compound);
  let balance = principal, contributed = 0, taxPaid = 0;
  const rows = [];
  for (let period = 1; period <= months; period++) {
    const add = (monthly + ((due === 'beginning' ? (period - 1) % 12 === 0 : period % 12 === 0) ? annual : 0)) * (1 + increase / 100) ** Math.floor((period - 1) / 12);
    const grossInterest = (balance + (due === 'beginning' ? add : 0)) * monthlyRate;
    const taxAmount = Math.max(0, grossInterest * tax / 100);
    balance += add + grossInterest - taxAmount; contributed += add; taxPaid += taxAmount;
    rows.push({ period, contribution: add, interest: grossInterest - taxAmount, balance });
  }
  return { balance, contributed, interest: balance - principal - contributed, taxPaid, real: balance / (1 + inflation / 100) ** years, rows };
}
export function parseNumbers(text) {
  const list = String(text).trim().split(/[\s,;]+/).map(Number);
  requireThat(list.length > 0 && list.length <= 1200 && list.every(Number.isFinite), 'Enter up to 1,200 numbers separated by commas or spaces.');
  return list;
}
export function npv(flows, rate) { return sum(flows.map((flow, index) => flow / (1 + rate) ** index)); }
export function irr(flows, times = flows.map((_, i) => i)) {
  requireThat(flows.some(x => x < 0) && flows.some(x => x > 0), 'IRR needs at least one negative and one positive cash flow.');
  const fn = rate => sum(flows.map((flow, index) => flow / (1 + rate) ** times[index]));
  const grid = [-.999, -.99, -.9, -.75, -.5, -.25, 0, .01, .05, .1, .2, .5, 1, 2, 5, 10, 100];
  const roots = [];
  for (let i = 1; i < grid.length; i++) if (fn(grid[i - 1]) * fn(grid[i]) <= 0) {
    const root = solve(fn, grid[i - 1], grid[i]);
    if (!roots.some(x => Math.abs(x - root) < 1e-6)) roots.push(root);
  }
  requireThat(roots.length > 0, 'No IRR was found between −99.9% and 10,000%.');
  return roots;
}
export function result(label, value, rows = [], extra = {}) { return { label, value, rows, ...extra }; }
export function loanResult(schedule, currency = 'USD', extraRows = []) {
  return result('Payment per period', money(schedule.payment, currency), [
    ['Loan principal', money(schedule.principal, currency)], ['Total interest', money(schedule.interest, currency)],
    ['Total payments', money(schedule.paid, currency)], ['Payments until payoff', number(schedule.periods)], ...extraRows,
  ], { schedule: schedule.rows, columns: ['period', 'payment', 'interest', 'principal', 'balance'], currency, periodLabel: schedule.frequency && schedule.frequency !== 12 ? 'Payment' : undefined,
    chart: [['Principal', schedule.principal], ['Interest', schedule.interest]] });
}
export function growthResult(g, principal, extraRows = []) {
  return result('Ending balance', money(g.balance), [['Starting amount', money(principal)], ['Contributions', money(g.contributed)], ['Net interest', money(g.interest)], ['Tax on interest', money(g.taxPaid)], ['Inflation-adjusted balance', money(g.real)], ...extraRows], {
    schedule: g.rows, columns: ['period', 'contribution', 'interest', 'balance'], chart: [['Starting amount', principal], ['Contributions', g.contributed], ['Interest', g.interest]],
  });
}
