// Independent numerical benchmarks. Only the actual side calls the application.
// Inputs omitted from a case use the form defaults. A changed default requires review.
import test from 'node:test';
import assert from 'node:assert/strict';
import {validate} from './finance/schema.js';
import {financialTools as F} from './finance/index.js';
import {healthTools as H} from './health/index.js';
import {everydayTools as E} from './everyday/age.js';
import {defaults} from './finance/schema.js';
import {tools} from './calculators.js';
import {cards} from './catalog.js';

const cases=new Map();
function add(ids,expected,inputs={},row){
  for(const id of ids.split(' ')){
    assert.ok(!cases.has(id),id);
    cases.set(id,{expected,inputs,row});
  }
}
// Discount independent unit cash flows one at a time.
const pv=(rate,n)=>Array.from({length:n},(_,i)=>(1+rate)**(-1-i)).reduce((a,b)=>a+b,0);
const loan=100000/pv(.005,120);
const home=320000/pv(.005,360);
add('mortgage mortgage-uk mortgage-amortization',home+525);
add('canadian-mortgage',320000/pv(1.03**(1/6)-1,360)+525);
add('loan payment amortization repayment student-loan credit-card mortgage-payoff business-loan personal-loan home-equity-loan',loan);
add('auto-loan boat-loan',32950/pv(.005,60));
let balance=20000;
for(let i=0;i<120;i++) balance=balance*1.005+500;
add('interest investment savings annuity compound-interest',balance);
add('retirement',50000+600*12,{retire:36,rate:0});
add('currency',(200*1.25*.98)+' EUR',{amount:200,rate:1.25,fee:2});
add('inflation',10000*1.03**10);
add('finance',(2000*pv(.005,10)-20000)*1.005**10);
// 2026 single brackets and standard deduction in the published model.
const tax=12400*.1+38000*.12+(85000-16100-50400)*.22;
add('tax',tax);
add('salary',25*8*(260-25));
add('401k',50000+75000*.13,{retire:36,rate:0});
add('interest-rate',6,{pay:loan});
add('sales-tax vat',108);
add('house-affordability',(100000*.28/12-525)*pv(.005,360)/.8);
add('rent',Math.min(5000*.3,5000*.4-300));
add('marriage',(.22-.12)*(50400-(40000-16100)));
add('estate-tax',400000,{realEstate:14100000});
add('pension',2500*12*25,{rate:0,cola:0});
add('social-security','Claim at age 70',{rate:0,cola:0}); // 20×3200 > 28×1800
add('annuity-payout',500000/pv(1.06**(1/12)-1,120));
add('credit-card-payoff debt-payoff',3,{debts:'A, 500, 0, 50\nB, 900, 0, 100',budget:500},'Payments until payoff');
add('debt-consolidation',15000/pv(.005,120));
const tuition=[10,11,12,13].reduce((s,y)=>s+30000*1.05**y,0);
add('college-cost',(tuition-10000*1.005**120)/((1.005**120-1)/.005));
add('simple-interest',10000*(1+3*.05));
add('cd',20000*1.005**120);
add('bond',25*pv(.03,20)+1000/1.03**20);
add('mutual-fund',19600,{rate:0,expense:0,monthly:0});
// The IRA input is nominal annual interest compounded monthly, deposits at year end.
const annualFactor=1.005**12;
const ira=20000*annualFactor**30+7000*(annualFactor**30-1)/(annualFactor-1);
add('roth-ira',ira);
add('ira',ira*.78);
add('rmd',500000/24.6);
add('cash-back-or-low-interest',29950/pv(.07/12,60)<32950/pv(.02/12,60)?'Cash back offer':'Low interest offer');
add('auto-lease',(12000/36+52000*.06/24)*1.07);
add('lease',(35000-20000/1.005**36)/pv(.005,36));
add('depreciation',(50000-5000)/5);
add('average-return',100*((1.1*.95*1.12*1.08)**.25-1));
add('margin',40);
add('discount',75);
add('debt-ratio',2150/60);
add('take-home-pay',(85000*(1-.05-.0765)-tax)/26);
add('refinance',100000/pv(.055/12,240));
add('budget',6000*.8-4350);
add('rental-property',2500*.95*.92-8800/12-225000/pv(.005,360));
add('irr',10,{flows:'11000'});
add('roi',50);
add('apr',6,{fees:0});
add('fha-loan',home*1.0175+525+320000*.0055/12);
add('va-mortgage',home*1.0215+525);
add('heloc',100000/pv(.005,240)+50/12);
add('down-payment',100000/.23);
add('rent-vs-buy',80000+320000/30,{rate:0,investment:0,rent:1000,hold:1,appreciation:0,selling:0},'Buyer net wealth after sale');
add('payback-period',4);
add('present-value',20000/1.06**10);
add('future-value',10000*1.06**10+1000*(1.06**10-1)/.06);
add('commission',1000);
add('percent-off',279*.8*.85);

// Check display precision, units and reference categories.
const resting=10*70+6.25*175-5*30+5;
add('bmi','22.9 kg/m²'); // 70 / 1.75²
add('calorie tdee',Math.round(resting*1.55).toLocaleString('en-US')+' kcal/day');
add('bmr',Math.round(resting).toLocaleString('en-US')+' kcal/day');
add('body-fat',Math.round((86.010*Math.log10(47/2.54)-70.041*Math.log10(175/2.54)+36.76)*10)/10+'%');
add('ideal-weight','70.5 kg (155.3 lb)'); // 50 + 2.3 × (175/2.54 − 60)
add('pace','6:00 /km');
add('army-body-fat',(85/175).toFixed(3));
add('lean-body-mass','56 kg (123.5 lb)'); // Boer 0.407×70 + 0.267×175 − 19.2
add('healthy-weight','56.7–76.3 kg'); // [18.5,24.9] × 1.75²
add('calories-burned',Math.round(3.5*3.5*70*30/200)+' kcal');
add('one-rep-max',(80*(1+8/30)).toFixed(1)+' kg');
add('target-heart-rate',(208-.7*30)+' bpm');
const cycle={lmp:'2026-01-01',cycle:28};
add('pregnancy due-date','Oct 8, 2026',cycle); // day 281
add('pregnancy-conception ovulation conception','Jan 15, 2026',cycle);
add('period','Jan 29, 2026',cycle);
add('pregnancy-weight-gain','25–35 lb (11.3–15.9 kg)');
add('macro','2,200 kcal');
add('carbohydrate',2200*.5/4+' g/day');
add('protein',2200*.2/4+' g/day');
add('fat-intake',(2200*.3/9).toFixed(1)+' g/day');
add('gfr',(142*(1/.9)**-1.2*.9938**50).toFixed(1)+' mL/min/1.73 m²');
add('body-type','Rectangle',{bust:90,waist:80,hip:90,highHip:85});
add('body-surface-area',Math.sqrt(175*70/3600).toFixed(3)+' m²');
add('bac',(330*.05*.789/(70*.68*10)-.015).toFixed(3)+'%');
add('age','24 years, 2 months, 3 days',{birth:'2000-01-01',target:'2024-03-04'});
for(const t of [...F,...H,...E].filter(t=>!t.directory)){
  const key=t.id.replace('-calculator','');
  test('independent benchmark '+key,()=>{
    const {expected,inputs,row}=cases.get(key);
    const m=t.modes[0], v={...defaults(m),...inputs};
    validate(m,v);
    const result=m.calculate(v);
    const actual=row?Object.fromEntries(result.rows)[row]:result.value;
    if(typeof expected==='string') return assert.equal(actual,expected);
    const number=Number(actual.replace(/CA|[$£,%]| years/g,''));
    assert.ok(Math.abs(number-expected)<(actual.includes('%')?.00051:.00501),key+' '+actual+' vs '+expected);
  });
}
const inputs={tax:[{amt:100,tax:5,tip:10,ppl:2}],pct:[{x:25,y:80}],sd:[{list:'1,2,3'}],conv:[{val:20,u:'c'}],pw:[{len:20,sym:'No'}],sleep:[{t:'08:00'}],frac:[{a:1,b:4,o:'+',c:1,d:2}],quad:[{a:1,b:-5,c:6}],pyt:[{a:8,b:15}],circ:[{r:2}],lcm:[{a:8,b:12}],pf:[{n:42}],mmm:[{l:'1,2,2,7'}],pnc:[{n:5,r:2}],pow:[{x:9,y:2}],base:[{n:31}],rom:[{n:49}],slope:[{a:0,b:0,c:3,d:4}],rnd:[{a:4,b:5,n:3}],dd:[{a:'2024-02-28',b:'2024-03-01'}],dow:[{d:'2000-01-01'}],gpa:[{l:'A,B'}],grade:[{c:80,w:50,t:85}],fuel:[{d:100,e:10,p:2}],ohm:[{v:12,r:3}],elec:[{w:1000,h:5,p:0.1}],conc:[{l:2,w:3,t:20}],wc:[{t:0,w:10}],dew:[{t:20,h:100}],b64:[{t:'foo'}]};
const patterns=[
 /Total \$115.00 .*Per person \$57.50/,/80 20\.00 .*31\.25%/,/Sample std dev 1\.0000 .*0\.8165/,/68\.0000 °F/,
 /password [A-Za-z0-9]{20} /,/22:45 or 00:15/,/3\/4 /,/3\.0000 , 2\.0000/,/17\.0000/,/Area 12\.5664/,
 /GCF 4 LCM 24/,/2 × 3 × 7/,/Mean 3\.0000 Median 2 Mode 2 Range 6/,/nCr 10 nPr 20/,/81\.0000 .*3\.000000/,
 /11111 Hex 1F Octal 37/,/XLIX/,/1\.3333 Distance 5\.0000/,/Numbers [45], [45], [45] /,/Days 2 /,/Saturday/,
 /GPA 3\.50/,/90\.0%/,/\$20\.00 Litres needed 10/,/4\.000 A Power 48\.0 W/,/\$15\.00 Daily kWh 5/,
 /1\.32 m³ Exact volume 1\.20/,/-3\.3°C/,/20\.0°C/,/Zm9v/
];
const expectedById=new Map(Object.keys(inputs).map((id,i)=>[id,patterns[i]]));
for(const c of cards.filter(c=>c.family==='legacy')){
  test('independent benchmark '+c.id,()=>{
    const result=tools.find(t=>t.id===c.id).calc(inputs[c.id][0]);
    assert.match(result.replace(/<[^>]*>/g,' ').replace(/\s+/g,' '),expectedById.get(c.id));
  });
}
test('independent cases cover the full calculator inventory',()=>{
  assert.equal(cases.size+expectedById.size,cards.filter(c=>!c.directory).length);
});

test('traditional IRA schedule tracks the before-tax account',()=>{
  const m=F.find(t=>t.id==='ira-calculator').modes[0];
  const result=m.calculate({...defaults(m),principal:1000,annual:500,rate:0,age:35,retire:37,tax:30});
  assert.equal(result.schedule.at(-1).balance,2000);
});
