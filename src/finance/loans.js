import { amortize, payment, periodicRate, payoffPeriods, solve, loanResult, money, number, percent, result, requireThat, sum } from './math.js';
import { n, s, t, mode, define, rateField, yearsField, compoundField, frequencyField, yesno } from './schema.js';

const principalField = n('principal', 'Loan amount ($)', 100000, .01);
const loanFields = [principalField, yearsField, rateField, compoundField, frequencyField];
const extras = [n('extra', 'Extra payment each period ($)', 0), n('annualExtra', 'Extra payment each year ($)', 0), n('lump', 'One-time extra payment ($)', 0), n('lumpPeriod', 'One-time payment period', 12, 1, 1200, { integer: true })];
const loanDescription = 'Each payment first covers interest on the remaining balance. The rest reduces principal. Extra payments reduce the balance sooner and shorten the repayment term. The last payment is capped at the remaining amount owed.';
const loanFormula = 'Payment = P × r / (1 − (1 + r)^(−n)); interest each period = balance × r. At 0% interest, payment = P / n.';
function loan(v, more = {}) {
  return amortize({ principal: v.principal, periods: Math.round(v.years * (v.frequency ?? 12)), ...v, ...more,
    rate: periodicRate(v.rate, v.compound ?? 12, v.frequency ?? 12) });
}
const fixedMode = mode('term', 'Fixed term', [...loanFields, ...extras], v => loanResult(loan(v)), loanDescription, loanFormula);
const payMode = mode('payment', 'Fixed payment', [principalField, rateField, compoundField, frequencyField, n('pay', 'Payment each period ($)', 1200, .01)], v => loanResult(loan({ ...v, years: 100 }, { pay: v.pay })), loanDescription, 'Number of payments = −ln(1 − P × r / payment) / ln(1 + r).');
export const loans = {};
for (const id of ['payment', 'repayment', 'credit-card']) loans[`${id}-calculator`] = define('Loans & debt', [fixedMode, payMode]);
loans['loan-calculator'] = define('Loans & debt', [fixedMode,
  mode('deferred', 'Deferred payment', loanFields.filter(x => x.key !== 'frequency'), v => { const end = v.principal * (1 + periodicRate(v.rate, v.compound, 1)) ** v.years; return result('Amount due at maturity', money(end), [['Amount borrowed', money(v.principal)], ['Total interest', money(end - v.principal)]]); }, 'A deferred loan has no interim payments. Interest compounds until the entire balance becomes due.', 'Maturity balance = principal × (1 + periodic rate)^periods.'),
  mode('bond', 'Predetermined maturity value', [n('face', 'Amount due at maturity ($)', 100000, .01), yearsField, rateField, compoundField], v => { const p = v.face / (1 + periodicRate(v.rate, v.compound, 1)) ** v.years; return result('Amount received today', money(p), [['Maturity value', money(v.face)], ['Interest', money(v.face - p)]]); }, 'Discount a single future repayment back to its value today.', 'Present value = maturity value / (1 + annual effective rate)^years.'),
]);
loans['amortization-calculator'] = define('Loans & debt', [fixedMode]);
loans['interest-rate-calculator'] = define('Loans & debt', [mode('rate', 'Find interest rate', [principalField, yearsField, n('pay', 'Monthly payment ($)', 1200, .01)], v => {
  const r = solve(r => payment(v.principal, r, Math.round(v.years * 12)) - v.pay, 0, 1, 'Payment is below a zero-interest repayment or the implied rate exceeds 1,200% APR.');
  const out = loanResult(amortize({ principal: v.principal, rate: r, periods: Math.round(v.years * 12) })); return { ...out, label: 'Nominal annual interest rate', value: percent(r * 1200) };
}, 'Recover a loan’s interest rate from the amount borrowed, term, and regular monthly payment. Fees are excluded; use APR to include them.', loanFormula)]);

const mortgageFields = [n('price', 'Home price', 400000, 1), n('down', 'Down payment', 80000), n('years', 'Loan term (years)', 30, 1, 100), rateField,
  n('tax', 'Property tax per year', 4800), n('insurance', 'Home insurance per year', 1500), n('hoa', 'HOA / condo fees per year', 0), n('other', 'Other costs per year', 0), n('pmi', 'Mortgage insurance per year', 0), ...extras];
function mortgage(v, id) {
  requireThat(v.down < v.price, 'Down payment must be less than the home price.');
  let p = v.price - v.down, upfront = 0;
  if (id === 'fha-loan') upfront = p * v.upfront / 100;
  if (id === 'va-mortgage') upfront = p * v.funding / 100;
  p += upfront;
  const currency = id === 'mortgage-calculator-uk' ? 'GBP' : id === 'canadian-mortgage' ? 'CAD' : 'USD';
  const base = loan({ ...v, principal: p, compound: id === 'canadian-mortgage' ? 2 : 12, extra: 0, annualExtra: 0, lump: 0 });
  const schedule = loan({ ...v, principal: p, compound: id === 'canadian-mortgage' ? 2 : 12 });
  const insurance = id === 'fha-loan' ? (v.price - v.down) * v.mip / 100 : v.pmi;
  const costs = (v.tax + v.insurance + v.hoa + v.other + insurance) / 12;
  const out = loanResult(schedule, currency, [['Principal & interest', money(schedule.payment, currency)], ['Property tax / month', money(v.tax / 12, currency)], ['Home insurance / month', money(v.insurance / 12, currency)], ['Mortgage insurance / month', money(insurance / 12, currency)], ['Other housing costs / month', money((v.hoa + v.other) / 12, currency)], ['Financed upfront fee', money(upfront, currency)], ['Interest saved by extra payments', money(base.interest - schedule.interest, currency)], ['Months saved', number(base.periods - schedule.periods)]]);
  return { ...out, label: 'Initial monthly housing payment', value: money(schedule.rows[0].payment + costs, currency), notes: ['The first month includes any extra principal due that month, capped at the payoff amount. For this estimate, taxes and insurance are held constant. Mortgage insurance is a user-entered estimate and is not automatically cancelled.'] };
}
for (const id of ['mortgage', 'mortgage-amortization', 'canadian-mortgage', 'mortgage-calculator-uk', 'fha-loan', 'va-mortgage']) {
  const currency = id === 'mortgage-calculator-uk' ? 'GBP' : id === 'canadian-mortgage' ? 'CAD' : 'USD';
  const dollarFields = ['price','down','tax','insurance','hoa','other','pmi','extra','annualExtra','lump'];
  const fields = mortgageFields.map(field => dollarFields.includes(field.key)
    ? {...field, currency, label:field.label.replace(' ($)', '') + ' (' + currency + ')'}
    : field);
  if (id === 'fha-loan') fields.push(n('upfront', 'Upfront FHA MIP (%) — verify your loan terms', 1.75, 0, 10), n('mip', 'Annual FHA MIP (%) — verify your loan terms', .55, 0, 10));
  if (id === 'va-mortgage') fields.push(n('funding', 'VA funding fee (%) — use 0 if exempt', 2.15, 0, 10));
  loans[id === 'mortgage-calculator-uk' ? id : `${id}-calculator`] = define('Mortgages & property', [mode('mortgage', 'Mortgage payment', fields, v => mortgage(v, id), `${loanDescription} ${id === 'canadian-mortgage' ? 'The Canadian version converts a nominal semiannual rate to a monthly rate.' : 'Taxes, insurance, and other ownership costs are shown separately from the loan.'}`, loanFormula)], { currency });
}
loans['mortgage-payoff-calculator'] = define('Mortgages & property', [mode('extra', 'Extra payments', [...loanFields, ...extras], v => { const base = loan({ ...v, extra: 0, annualExtra: 0, lump: 0 }); const accelerated = loan(v); return loanResult(accelerated, 'USD', [['Interest saved', money(base.interest - accelerated.interest)], ['Payments saved', number(base.periods - accelerated.periods)]]); }, loanDescription, loanFormula), payMode]);

const vehicleFields = [n('price', 'Vehicle price ($)', 35000, 1), n('months', 'Loan term (months)', 60, 1, 600, { integer: true }), rateField, n('down', 'Down payment ($)', 5000), n('trade', 'Trade-in value ($)', 0), n('owed', 'Balance owed on trade-in ($)', 0), n('rebate', 'Cash incentive ($)', 0), n('tax', 'Sales tax (%)', 7, 0, 100), n('fees', 'Title, registration & fees ($)', 500), yesno('financeFees', 'Finance taxes and fees?'), yesno('tradeTax', 'Deduct trade-in from taxable price?', 'no')];
function vehicle(v) {
  const tax = Math.max(0, v.price - (v.tradeTax === 'yes' ? v.trade : 0)) * v.tax / 100;
  const principal = v.price - v.down - v.trade - v.rebate + v.owed + (v.financeFees === 'yes' ? tax + v.fees : 0);
  requireThat(principal > 0, 'Down payment, trade-in and rebates must leave a positive loan balance.');
  const schedule = amortize({ principal, rate: v.rate / 1200, periods: v.months });
  return loanResult(schedule, 'USD', [['Sales tax', money(tax)], ['Upfront cash', money(v.down + (v.financeFees === 'yes' ? 0 : tax + v.fees))], ['Total cost including trade-in equity', money(v.price - v.rebate + tax + v.fees + schedule.interest)]]);
}
for (const id of ['auto-loan', 'boat-loan']) loans[`${id}-calculator`] = define('Loans & debt', [mode('price', 'From vehicle price', vehicleFields, vehicle, 'Includes trade-in equity, any outstanding trade-in debt, incentives, taxes, and fees. Enter the tax treatment applicable to your purchase.', loanFormula), mode('budget', 'From monthly budget', [n('pay', 'Monthly payment budget ($)', 650, .01), ...vehicleFields.filter(f => f.key !== 'price')], v => { const price = solve(price => { const tax = Math.max(0, price - (v.tradeTax === 'yes' ? v.trade : 0)) * v.tax / 100; return payment(price - v.down - v.trade - v.rebate + v.owed + (v.financeFees === 'yes' ? tax + v.fees : 0), v.rate / 1200, v.months) - v.pay; }, 0, 1e9); return { ...vehicle({ ...v, price }), label: 'Affordable vehicle price', value: money(price) }; }, 'Work backwards from a monthly payment budget to a vehicle purchase price.', loanFormula)]);

for (const id of ['business-loan', 'personal-loan', 'home-equity-loan', 'apr']) loans[`${id}-calculator`] = define(id === 'home-equity-loan' ? 'Mortgages & property' : 'Loans & debt', [mode('fees', 'Payment & APR', [...loanFields, n('fees', 'Upfront / withheld fees ($)', 2500), n('financed', 'Financed fees ($)', 0), n('insurance', 'Insurance per payment ($)', 0)], v => {
  requireThat(v.fees < v.principal, 'Upfront fees must be less than the loan amount.');
  const out = loanResult(loan({ ...v, principal: v.principal + v.financed }));
  const pay = payment(v.principal + v.financed, periodicRate(v.rate, v.compound, v.frequency), Math.round(v.years * v.frequency));
  const apr = solve(r => payment(v.principal - v.fees, r, Math.round(v.years * v.frequency)) - pay - v.insurance, 0, 100);
  out.rows.push(['Net loan proceeds', money(v.principal - v.fees)], ['Payment including insurance', money(pay + v.insurance)], ['APR including fees & insurance', percent(apr * v.frequency * 100)]);
  return id === 'apr' ? { ...out, label: 'Annual percentage rate', value: percent(apr * v.frequency * 100) } : out;
}, 'Fees lower the usable proceeds of a loan or increase the financed amount. APR is solved from net proceeds and the actual stream of payments.', 'Net proceeds = present value of payments discounted at the periodic APR. Annual APR = periodic APR × payments per year.')]);

loans['student-loan-calculator'] = define('Loans & debt', [fixedMode, payMode, mode('defer', 'In-school deferment', [...loanFields, n('defer', 'Months before repayment', 24, 0, 120, { integer: true }), yesno('subsidized', 'Interest subsidized during deferment?', 'no')], v => { const accrued = v.subsidized === 'yes' ? 0 : v.principal * v.rate / 1200 * v.defer; return loanResult(loan({ ...v, principal: v.principal + accrued }), 'USD', [['Capitalized deferment interest', money(accrued)]]); }, 'Unsubsidized interest accrues simply during deferment, then is added to the balance when repayment starts. Subsidized loans accrue no borrower-paid interest during the modelled deferment.', 'Capitalized interest = principal × annual rate × deferment months / 12.')]);

loans['heloc-calculator'] = define('Mortgages & property', [mode('heloc', 'Draw & repayment', [principalField, rateField, n('draw', 'Draw period (years)', 10, 1, 30), n('years', 'Repayment period (years)', 20, 1, 50), n('fees', 'Closing costs ($)', 1000), n('annual', 'Annual account fee ($)', 50)], v => {
  const schedule = loan({ ...v, compound: 12, frequency: 12 }); const drawInterest = v.principal * v.rate / 100 * v.draw;
  const out = loanResult(schedule, 'USD', [['Interest-only draw payment / month', money(v.principal * v.rate / 1200 + v.annual / 12)], ['Draw-period interest', money(drawInterest)], ['Total fees', money(v.fees + v.annual * (v.draw + v.years))], ['Lifetime interest & fees', money(schedule.interest + drawInterest + v.fees + v.annual * (v.draw + v.years))]]);
  return { ...out, label: 'Repayment-period monthly payment', value: money(schedule.payment + v.annual / 12), notes: ['Assumes the full balance is drawn immediately, stays constant during the draw period, and the entered interest rate remains unchanged.'] };
}, 'The draw period uses interest-only payments. After it ends, the outstanding balance amortizes over the repayment period.', loanFormula)]);

loans['refinance-calculator'] = define('Mortgages & property', [mode('compare', 'Compare loans', [principalField, n('rate', 'Current annual rate (%)', 7, 0, 100), n('years', 'Remaining term (years)', 25, 1 / 12, 100), n('newRate', 'New annual rate (%)', 5.5, 0, 100), n('newYears', 'New term (years)', 20, 1 / 12, 100), n('fees', 'Closing costs ($)', 5000), n('points', 'Points (%)', 0, 0, 20), n('cash', 'Cash out ($)', 0)], v => {
  const old = loan(v), fresh = loan({ ...v, principal: v.principal + v.cash, rate: v.newRate, years: v.newYears }); const costs = v.fees + (v.principal + v.cash) * v.points / 100, savings = old.payment - fresh.payment;
  return { ...loanResult(fresh), label: 'New monthly payment', rows: [['Current payment', money(old.payment)], ['Monthly payment reduction', money(savings)], ['Closing costs & points', money(costs)], ['Simple cash-flow break-even', savings <= 0 ? 'No monthly payment savings' : costs / savings > Math.min(old.periods, fresh.periods) ? 'Not reached while both loans have payments' : `${number(costs / savings)} months`], ['Old remaining interest', money(old.interest)], ['New total interest', money(fresh.interest)], ['Lifetime interest savings after closing costs', money(old.interest - fresh.interest - costs)], ['Cash received at closing', money(v.cash)]], notes: ['Break-even compares payment reductions with closing costs; it does not adjust for different loan terms or the opportunity cost of cash-out proceeds.'] };
}, 'Compare the remaining original loan against a new loan. A smaller payment can still cost more over a longer term.', loanFormula)]);

const leaseFields = [n('price', 'Asset / vehicle value ($)', 35000, 1), n('residual', 'Residual value at end ($)', 20000), n('months', 'Lease term (months)', 36, 1, 600, { integer: true }), rateField];
loans['lease-calculator'] = define('Loans & debt', [mode('fixed', 'Fixed rate', leaseFields, v => { requireThat(v.residual <= v.price, 'Residual value cannot exceed asset value.'); const pay = payment(v.price, v.rate / 1200, v.months, v.residual); return result('Monthly lease payment', money(pay), [['Total lease payments', money(pay * v.months)], ['Residual buyout', money(v.residual)], ['Financing cost', money(pay * v.months + v.residual - v.price)]]); }, 'Discount the residual value from the asset price, then amortize the difference over the lease term.', 'Payment = (price − residual / (1+r)^n) × r / (1 − (1+r)^−n).'), mode('rate', 'Fixed payment', [...leaseFields.filter(f => f.key !== 'rate'), n('pay', 'Monthly payment ($)', 550, .01)], v => result('Implied nominal annual rate', percent(solve(r => payment(v.price, r, v.months, v.residual) - v.pay, 0, 1) * 1200)), 'Solve for the interest rate implied by the lease payment.', 'Present value of lease payments + discounted residual = asset value.')]);
loans['auto-lease-calculator'] = define('Loans & debt', [mode('auto', 'Auto lease', [...leaseFields, n('down', 'Down payment ($)', 3000), n('trade', 'Trade-in credit ($)', 0), n('tax', 'Sales tax on payments (%)', 7, 0, 100)], v => {
  const cost = v.price - v.down - v.trade; requireThat(cost >= v.residual, 'Adjusted price must be at least the residual value.'); const depreciation = (cost - v.residual) / v.months, finance = (cost + v.residual) * v.rate / 2400, base = depreciation + finance;
  return result('Monthly lease payment', money(base * (1 + v.tax / 100)), [['Depreciation per month', money(depreciation)], ['Finance charge per month', money(finance)], ['Tax per month', money(base * v.tax / 100)], ['Money factor', number(v.rate / 2400)], ['Total out-of-pocket', money(base * (1 + v.tax / 100) * v.months + v.down)], ['Residual buyout before tax', money(v.residual)]]);
}, 'An auto lease combines depreciation and a financing charge. This model taxes monthly payments; upfront sales-tax rules vary by location.', 'Monthly base payment = (capitalized cost − residual) / months + (capitalized cost + residual) × money factor. Money factor = APR / 2400.')]);
loans['cash-back-or-low-interest-calculator'] = define('Loans & debt', [mode('compare', 'Compare offers', [...vehicleFields.filter(f => !['rate', 'rebate'].includes(f.key)), n('rebate', 'Cash rebate offer ($)', 3000), n('rate', 'Rate with cash rebate (%)', 7, 0, 100), n('low', 'Promotional low rate (%)', 2, 0, 100)], v => {
  const a = vehicle(v), b = vehicle({ ...v, rebate: 0, rate: v.low }); const total = out => sum(out.schedule.map(row => row.payment)); const difference = total(a) - total(b);
  return result('Lower loan repayment cost', difference <= 0 ? 'Cash rebate offer' : 'Low interest offer', [['Cash rebate monthly payment', a.value], ['Low interest monthly payment', b.value], ['Cash rebate total loan payments', money(total(a))], ['Low interest total loan payments', money(total(b))], ['Difference in total payments', money(Math.abs(difference))]]);
}, 'Compare two mutually exclusive purchase incentives with the same taxes, fees, down payment, and loan term.', 'Compare total of amortized payments for the rebate and promotional-rate loans.')]);

function parseDebts(text) {
  const rows = text.trim().split('\n').map((line, i) => { const parts = line.split(',').map(x => x.trim()); requireThat(parts.length === 4, `Debt row ${i + 1}: enter name, balance, APR, minimum payment.`); const [name, ...numbers] = parts; const [balance, rate, minimum] = numbers.map(Number); requireThat(numbers.every(x => x !== '') && [balance, rate, minimum].every(Number.isFinite) && balance > 0 && rate >= 0 && rate <= 100 && minimum > 0, `Check the values on debt row ${i + 1}.`); return { name, balance, rate, minimum, interest: 0, payoff: 0 }; });
  requireThat(rows.length <= 20, 'Use at most 20 debts.'); return rows;
}
const debtField = t('debts', 'Debts: name, balance, APR %, monthly minimum', 'Credit card, 5000, 22, 150\nPersonal loan, 10000, 9, 250', 'One debt per line. Up to 20 debts. Do not put commas inside numbers.');
function debtSchedule(debts, budget, method) {
  const initial = sum(debts.map(x => x.balance)); requireThat(budget >= sum(debts.map(x => x.minimum)), 'Monthly budget must cover the listed minimum payments.');
  const rows = []; let allInterest = 0;
  for (let month = 1; debts.some(d => d.balance > .001) && month <= 1200; month++) {
    let remaining = budget, interest = 0, paid = 0;
    for (const d of debts) { if (d.balance <= .001) continue; const charge = d.balance * d.rate / 1200; d.balance += charge; d.interest += charge; interest += charge; const pay = Math.min(d.balance, d.minimum); d.balance -= pay; remaining -= pay; paid += pay; }
    const order = [...debts].sort((a, b) => method === 'snowball' ? a.balance - b.balance : b.rate - a.rate);
    for (const d of order) { const pay = Math.min(d.balance, Math.max(0, remaining)); d.balance -= pay; remaining -= pay; paid += pay; if (d.balance <= .001 && !d.payoff) d.payoff = month; }
    const balance = sum(debts.map(x => x.balance)); allInterest += interest; rows.push({ period: month, payment: paid, interest, principal: paid - interest, balance });
    requireThat(paid > interest, 'Budget does not cover monthly interest. Increase the payment.');
  }
  requireThat(sum(debts.map(x => x.balance)) < .01, 'Debt payoff exceeds 100 years. Increase the budget.');
  return { rows, interest: allInterest, paid: initial + allInterest, principal: initial, payment: budget, periods: rows.length };
}
for (const id of ['debt-payoff', 'credit-card-payoff']) loans[`${id}-calculator`] = define('Loans & debt', [mode('debts', 'Multiple debts', [debtField, n('budget', 'Total monthly payment budget ($)', 600, .01), s('method', 'Payoff strategy', [['Avalanche: highest rate first', 'avalanche'], ['Snowball: smallest balance first', 'snowball']])], v => { const debts = parseDebts(v.debts); const out = loanResult(debtSchedule(debts, v.budget, v.method)); out.rows.push(...debts.map(d => [`${d.name} paid off`, `Month ${d.payoff}`])); return out; }, 'Minimum payments go to every debt. Remaining money targets the highest-rate debt (avalanche) or smallest balance (snowball). Payments freed by paid-off debts remain in the total budget.', 'Monthly interest = remaining balance × APR / 12. Reallocate surplus after minimum payments.')]);
loans['debt-consolidation-calculator'] = define('Loans & debt', [mode('compare', 'Consolidation comparison', [debtField, n('budget', 'Current monthly budget ($)', 600, .01), rateField, yearsField, n('fees', 'Consolidation fees paid upfront ($)', 500)], v => { const debts = parseDebts(v.debts), principal = sum(debts.map(d => d.balance)); const before = debtSchedule(debts, v.budget, 'avalanche'), after = loan({ ...v, principal }); return loanResult(after, 'USD', [['Current payment budget', money(v.budget)], ['Current total interest', money(before.interest)], ['Current payoff months', number(before.periods)], ['Savings after consolidation fees', money(before.interest - after.interest - v.fees)]]); }, 'Compare your current avalanche payoff plan with one new consolidation loan. Upfront fees are included in the savings comparison.', loanFormula)]);
