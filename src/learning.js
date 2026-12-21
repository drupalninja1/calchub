import { defaults, validate } from './finance/schema.js';
import { guideKey } from './guides.js';

// Different use cases can share a calculation engine. Keep the live defaults intact.
const cases = {
  'mortgage-amortization': ['A borrower adds 150 to principal each month. Compare the balance after twelve installments with the same mortgage at zero extra payment.', {extra:150}],
  'mortgage-payoff': ['Apply a single 5,000 payment at month 24 of a loan with fifteen years left. Moving the same payment to month 12 changes the interest saved.', {principal:185000,years:15,lump:5000,lumpPeriod:24}],
  'mortgage-uk': ['A buyer puts down £45,000 on a £300,000 home. The balance is £255,000 before interest. Recurring costs here are illustrative and can be replaced with your own quotes.', {price:300000,down:45000,years:25,tax:0,insurance:360}],
  'canadian-mortgage': ['A C$120,000 deposit leaves C$480,000 to amortize over 25 years. The model converts a semiannual nominal rate to the monthly rate used in the schedule.', {price:600000,down:120000,years:25,rate:5}],
  payment: ['A 12,000 purchase is financed over three years. Compare this installment with a five-year term to see how much current spending capacity the longer term frees up.', {principal:12000,years:3,rate:7}],
  amortization: ['A one-year balance gives twelve rows to reconcile. Add the principal entries and compare their sum with the starting loan, allowing for rounding.', {principal:3600,years:1,rate:8}],
  repayment: ['A borrower adds 75 per month to a four-year repayment plan. Compare the final payment number and total interest against the same plan with no extra payment.', {principal:9600,years:4,extra:75}],
  'credit-card': ['For a card with a 2,400 balance and a 21% nominal rate, the first month accrues 42 in interest. Only the part of the installment above that amount reduces the balance.', {principal:2400,rate:21,years:2}],
  'student-loan': ['This graduate starts repayment with a 28,000 balance. To investigate a later start, compare the in-school deferment mode using the same balance and rate.', {principal:28000,rate:5.5}],
  'boat-loan': ['A boat valued at 8,000 on trade still has 3,000 owed. Its net contribution is 5,000 before the separate cash down payment.', {price:42000,months:84,trade:8000,owed:3000,down:4000}],
  'auto-loan': ['A dealer rebate reduces the transaction amount. Compare the total financed with an otherwise identical purchase without the rebate.', {rebate:1500}],
  interest: ['With no deposits, the change from 10,000 over three years isolates the effect of the assumed interest rate and compounding.', {principal:10000,years:3,monthly:0,rate:4}],
  'compound-interest': ['At 5% compounded monthly, the first month on 1,200 earns 5. The next month starts from 1,205, so it earns slightly more.', {principal:1200,years:1,monthly:0,rate:5}],
  savings: ['A saver starts at zero and sets aside 150 each month plus 500 annually. Over three years that contributes 6,900 before interest.', {principal:0,monthly:150,annual:500,years:3,rate:3}],
  annuity: ['A starting premium of 25,000 grows with deposits at the beginning of each month. Use the ending balance as a starting value in the payout tool to explore distributions.', {principal:25000,monthly:250,years:15,due:'beginning'}],
  vat: ['A net invoice of 250 with an illustrative 20% VAT rate adds 50. Try removing the same percentage from the gross invoice using the reverse mode.', {amount:250,rate:20}],
  'credit-card-payoff': ['Two cards require 115 in minimum payments. A 300 monthly budget leaves 185 to direct toward the priority card in the first month.', {debts:'Card A, 1200, 16, 40\nCard B, 3200, 24, 75',budget:300}],
  'roth-ira': ['Compare a twenty-year contribution window with the same annual amount over a longer saving period. Check how much of the difference comes from the deposits themselves.', {age:45,retire:65,annual:5000}],
  'business-loan': ['A business finances equipment over five years and pays a fee from the advance. Compare the available cash with the amount on the equipment invoice.', {principal:75000,years:5,fees:1500}],
  'personal-loan': ['A 300 fee is withheld from a 10,000 loan. The borrower receives 9,700 initially, while payments are calculated on the full balance.', {principal:10000,years:3,rate:9,fees:300}],
  'home-equity-loan': ['A renovation uses 35,000 plus 800 in financed fees. Compare the payment with a scenario that covers the fees separately at closing.', {principal:35000,years:12,fees:0,financed:800}],
  bmr: ['This resting estimate uses the equation selected below. Keeping measurements constant and changing the activity setting gives a way to separate resting and daily energy.', {age:42,height:168,weight:64,sex:'female'}],
  tdee: ['The light activity setting scales resting energy by 1.375. Compare the result with the sedentary setting for the same measurements to see the multiplier effect.', {activity:1.375}],
  pregnancy: ['Using the first day of the last period as the reference, the selected observation is exactly 70 days later. This corresponds to ten completed weeks.', {lmp:'2026-01-01',cycle:28,asOf:'2026-03-12'}],
  'pregnancy-conception': ['A known due date can be used as a reference for a backward estimate. The result describes the model timeline and cannot identify a particular encounter.', {method:'due',due:'2026-10-08',asOf:'2026-03-12'}],
  'due-date': ['This example starts from an IVF transfer of a five-day embryo. Keeping the transfer date and changing the embryo age shifts the estimated due date.', {method:'ivf',transfer:'2026-01-20',embryo:5,asOf:'2026-03-12'}],
  period: ['A 30-day cycle beginning April 1 projects the next start on May 1. Changing the bleeding duration affects the end dates in the table.', {lmp:'2026-04-01',cycle:30,duration:5}],
  conception: ['A 32-day cycle places the modeled fertile window later than a 28-day cycle with the same start. Compare the window boundaries in both runs.', {lmp:'2026-05-01',cycle:32}],
  carbohydrate: ['A 2,000 calorie budget assigns 40% to carbohydrates. The remaining 60% is divided equally between protein and fat by energy.', {calories:2000,carbs:40,protein:30,fat:30}],
  protein: ['One quarter of 2,400 calories is 600 protein calories. Dividing by four gives 150 grams in this arithmetic example.', {calories:2400,protein:25,carbs:45,fat:30}],
  'fat-intake': ['A quarter of 1,800 calories is 450 fat calories. Compare grams with the equal energy share assigned to protein.', {calories:1800,carbs:50,protein:25,fat:25}]
};
export function exampleFor(mode,tool) {
  const scenario = tool && tool.modes[0]===mode && cases[guideKey(tool)];
  const [context,changes] = scenario || [];
  const values = {...defaults(mode),...changes};
  validate(mode,values);
  const inputs = mode.fields.filter(f=>!f.showWhen || f.showWhen(values)).map(f=>{
    const value=values[f.key];
    const currency = f.currency || (mode.id === 'exchange' && f.key === 'amount' ? values.from : null);
    if (currency) return [f.label, value.toLocaleString('en-US',{style:'currency',currency})];
    return [f.label, f.type==='select' ? f.options.find(option=>option[1]===value)[0] : String(value)];
  });
  return {inputs,context,output:mode.calculate(values)};
}
