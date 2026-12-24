import test from 'node:test';
import assert from 'node:assert/strict';
import { financialTools } from './finance/index.js';
import { healthTools } from './health/index.js';
import { everydayTools } from './everyday/age.js';
import { defaults, validate } from './finance/schema.js';
import { payment, futureValue } from './finance/math.js';
import { bmr, bmi } from './health/common.js';
import { exampleFor } from './learning.js';
import { tools } from './calculators.js';
import { cards } from './catalog.js';
import { methods,examples,checks } from './legacy-examples.js';

const legacy=(id,v)=>tools.find(t=>t.id===id).calc(v);
const calculate=(id,changes)=>{
  const m=financialTools.find(t=>t.id===id+'-calculator').modes[0];
  const values={...defaults(m),...changes};
  validate(m,values);
  return m.calculate(values);
};
test('mortgage first installment includes month-one principal but never overpays',()=>{
  const inputs={price:12000,down:0,years:1,rate:0,tax:1200,insurance:240,lump:400,lumpPeriod:1};
  assert.equal(calculate('mortgage',inputs).value,'$1,520.00');
  assert.equal(calculate('mortgage',{...inputs,extra:20000}).value,'$12,120.00');
  assert.equal(calculate('mortgage-payoff',{principal:12000,years:1,rate:0,extra:500}).schedule.length,8);
});
test('affordability and rent use monthly income, housing costs and debt caps',()=>{
  assert.equal(calculate('house-affordability',{income:120000,front:30,back:35,debt:1000,tax:1200,insurance:0,rate:0,years:10,down:20}).value,'$360,000.00');
  assert.equal(calculate('rent',{income:60000,debt:1800}).value,'$200.00');
  assert.equal(calculate('rent',{income:60000,debt:2800}).value,'$0.00');
});
test('refinance does not extrapolate beyond the shared repayment window',()=>{
  const out=calculate('refinance',{principal:12000,rate:1,newRate:0,years:1,newYears:1,fees:5000});
  assert.match(Object.fromEntries(out.rows)['Simple cash-flow break-even'],/Not reached/);
});
test('tiny periodic rates do not lose payment precision',()=>{
  assert.ok(Math.abs(payment(12000,1e-12,12)-1000)<1e-6);
  assert.ok(Math.abs(futureValue(0,1000,1e-12,12)-12000)<1e-5);
});
test('adult BMI and Mifflin estimates at known values',()=>{
  const v={weight:80,height:200,age:40,sex:'male',formula:'mifflin'};
  assert.equal(bmi(v),20);
  assert.equal(bmr(v),1855);
  assert.equal(bmr({...v,sex:'female'}),1689);
});
test('list parsing, ratios, invalid dates and bounded inputs',()=>{
  assert.match(legacy('sd',{list:' 2, 4, '}),/1.4142/);
  assert.throws(()=>legacy('mmm',{l:'1,typo,3'}),/finite/);
  assert.match(legacy('frac',{a:1,b:0,c:1,d:2,o:'÷'}),/zero/);
  assert.match(legacy('lcm',{a:-12,b:18}),/>36</);
  assert.match(legacy('gpa',{l:'A, Z'}),/Check/);
  assert.match(legacy('dd',{a:'2025-02-29',b:'2025-03-01'}),/calendar/);
  assert.match(legacy('pow',{x:-8,y:3}),/-2.000000/);
  assert.match(legacy('conv',{val:1000000,u:'lb'}),/453,592.3700/);
  assert.match(legacy('grade',{w:0,c:50,t:70}),/positive/);
  assert.match(legacy('ohm',{r:0,v:5}),/positive/);
  assert.match(legacy('dew',{h:101,t:5}),/humidity/);
});
test('all short calculators have a method and example and reject empty fields',()=>{
  for(const {id} of cards.filter(c=>c.family==='legacy')){
    assert.ok(methods[id] && examples[id] && checks[id]?.length===2,id);
    assert.match(legacy(id,{}),/Complete/);
  }
});
test('all visible fields reject blanks and invalid types, all examples render',()=>{
  for(const tool of [...financialTools,...healthTools,...everydayTools]) for(const m of tool.modes){
    const v=defaults(m);
    validate(m,v);
    const {output}=exampleFor(m,tool);
    assert.doesNotMatch(JSON.stringify(output),/NaN|Infinity|∞/);
    for(const f of m.fields.filter(f=>!f.showWhen||f.showWhen(v))){
      const invalid=['','   ',null];
      if(f.type==='number') invalid.push(Infinity,NaN,1e200);
      if(f.type==='date') invalid.push('2025-02-29','0000-01-01');
      if(f.type==='select') invalid.push('__invalid__');
      for(const x of invalid) assert.throws(()=>validate(m,{...v,[f.key]:x}),tool.id+' '+f.key);
    }
  }
});
