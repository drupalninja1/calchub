import { sitePath } from '../base.js';
import ResultValue from './ResultValue.jsx';
import MoneyInput from './MoneyInput.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { defaults, validate } from './schema.js';
import { ToolLink } from '../ToolLink.jsx';
import { categoryUrl } from '../routes.js';
import { guideFor, guideKey } from '../guides.js';
import { money, number } from './math.js';
import './finance.css';
import CalculatorLearning from '../CalculatorLearning.jsx';

const columnNames = { period: 'Month', payment: 'Payment', interest: 'Interest', principal: 'Principal', balance: 'Balance', contribution: 'Deposit', cashFlow: 'Cash flow', discounted: 'Discounted cash flow', cumulative: 'Cumulative net', depreciation: 'Depreciation', accumulated: 'Accumulated depreciation', income: 'Income', expenses: 'Expenses', debtService: 'Debt service', buyingWealth: 'Buyer net wealth', rentingWealth: 'Renter net wealth' };
function Schedule({ output }) {
  const [annual, setAnnual] = useState(false);
  const [all, setAll] = useState(false);
  let rows = output.schedule;
  const canAnnual = !output.periodLabel && output.columns.includes('balance');
  if (annual && canAnnual) {
    const grouped = [];
    rows.forEach((row, index) => {
      const year = Math.floor(index / 12);
      if (!grouped[year]) grouped[year] = { period: year + 1 };
      for (const key of output.columns.filter(x => x !== 'period')) grouped[year][key] = key === 'balance' ? row[key] : (grouped[year][key] || 0) + row[key];
    });
    rows = grouped;
  }
  const period = annual && canAnnual ? 'Year' : output.periodLabel || 'Month';
  const visible = all ? rows : rows.slice(0, 24);
  function download() {
    const csv = [output.columns.map(key => key === 'period' ? period : columnNames[key]).join(','), ...rows.map(row => output.columns.map(key => typeof row[key] === 'number' ? (key === 'period' ? row[key] : row[key].toFixed(2)) : '').join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a'); link.href = url; link.download = 'calculatorlinks-schedule.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className="financial-section">
    <div className="section-title"><h2>Detailed schedule</h2><div className="schedule-actions">
      {canAnnual && <button type="button" className="chip" onClick={() => { setAnnual(value => !value); setAll(false); }}>{annual ? 'Show monthly' : 'Show yearly'}</button>}
      <button type="button" className="chip" onClick={download}>Download CSV</button>
    </div></div>
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Calculation schedule">
      <table className="finance-table"><caption>{rows.length} {period.toLowerCase()}s in this projection</caption><thead><tr>{output.columns.map(key => <th key={key} scope="col">{key === 'period' ? period : columnNames[key] || key}</th>)}</tr></thead>
        <tbody>{visible.map(row => <tr key={row.period}>{output.columns.map(key => <td key={key}>{key === 'period' ? row[key] : money(row[key], output.currency || 'USD')}</td>)}</tr>)}</tbody>
      </table>
    </div>
    {rows.length > 24 && <button className="text-button" onClick={() => setAll(value => !value)}>{all ? 'Show first 24 rows' : `Show all ${rows.length} rows`}</button>}
  </section>;
}

function Breakdown({ values }) {
  const parts = values.filter(([, value]) => Number.isFinite(value) && value > 0);
  const total = parts.reduce((sum, [, value]) => sum + value, 0);
  if (!total) return null;
  return <div className="breakdown"><div className="breakdown-bar" aria-hidden="true">{parts.map(([label, value], i) => <span key={label} style={{ width: `${value / total * 100}%`, background: `var(--chart-${i % 5})` }} />)}</div><ul>{parts.map(([label, value], i) => <li key={label}><span className="legend-dot" style={{ background: `var(--chart-${i % 5})` }} />{label}<b>{number(value / total * 100)}%</b></li>)}</ul></div>;
}

function CalculatorForm({ tool, activeMode }) {
  const [values, setValues] = useState(() => defaults(activeMode));
  const [output, setOutput] = useState(() => { try { return activeMode.calculate(defaults(activeMode)); } catch { return null; } });
  const [error, setError] = useState('');
  const optionalPayment = tool.id === 'mortgage-calculator';
  const [includePayment, setIncludePayment] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [rateStatus, setRateStatus] = useState('');
  const [fetching, setFetching] = useState(false);
  const outputRef = useRef(null);
  const requestRef = useRef(null);
  const versionRef = useRef(0);
  useEffect(() => () => requestRef.current?.abort(), []);
  function update(field, raw) {
    const value = field.type === 'number' ? (raw === '' ? '' : Number(raw)) : field.type === 'select' ? field.options.find(([, value]) => String(value) === raw)?.[1] : raw;
    setValues(previous => ({ ...previous, [field.key]: value })); setDirty(true); setError('');
    if (['from', 'to', 'rate'].includes(field.key)) { versionRef.current++; requestRef.current?.abort(); setRateStatus(''); setFetching(false); }
  }
  function calculate(event) {
    event.preventDefault();
    const inputs = optionalPayment && !includePayment
      ? { ...values, lump: 0, lumpPeriod: 1 }
      : values;
    try { validate(activeMode, inputs); const next = activeMode.calculate(inputs); setAnimate(true); setOutput(next); setError(''); setDirty(false); requestAnimationFrame(() => outputRef.current?.focus()); }
    catch (error) { setDirty(false);
      requestAnimationFrame(()=>document.getElementById('calculation-error')?.focus());
      setError(error.message || 'Please check your inputs.'); setOutput(null); }
  }
  async function loadRate() {
    const version = ++versionRef.current; requestRef.current?.abort(); const controller = new AbortController(); requestRef.current = controller;
    setFetching(true); setRateStatus('Loading reference rate…');
    try {
      if (values.from === values.to) { setValues(v => ({ ...v, rate: 1 })); setRateStatus('Same currency: 1:1.'); setDirty(true); return; }
      const response = await fetch(`https://api.frankfurter.app/latest?from=${encodeURIComponent(values.from)}&to=${encodeURIComponent(values.to)}`, { signal: controller.signal });
      if (!response.ok) throw new Error('No rate'); const data = await response.json(); const rate = data.rates?.[values.to];
      if (!Number.isFinite(rate) || rate <= 0 || !data.date) throw new Error('No rate');
      if (version !== versionRef.current) return;
      setValues(v => ({ ...v, rate })); setDirty(true); setRateStatus(`Frankfurter reference rate dated ${data.date}. Click Calculate to apply.`);
    } catch (error) { if (error.name !== 'AbortError') setRateStatus('Reference rate unavailable for this pair or connection. Enter your bank’s quoted rate manually.'); }
    finally { if (version === versionRef.current) setFetching(false); }
  }
  const fields = activeMode.fields.filter(field => !field.showWhen || field.showWhen(values));
  const paymentFields = optionalPayment
    ? fields.filter(field => field.key === 'lump' || field.key === 'lumpPeriod')
    : [];
  function renderField(field) {
    return <div className={`finance-field${field.type === 'textarea' ? ' wide' : ''}`} key={field.key}>
      <label htmlFor={`finance-${field.key}`}>{optionalPayment && field.key === 'lumpPeriod' ? 'Payment month' : field.label}</label>
      {field.currency || (tool.id === 'currency-calculator' && field.key === 'amount') ? <MoneyInput id={'finance-'+field.key} currency={field.currency || values.from} min={field.min} max={field.max} value={values[field.key]} onChange={event=>update(field,event.target.value)} aria-describedby={field.hint ? "hint-"+field.key : undefined}/> : field.type === 'select' ? <select id={`finance-${field.key}`} value={values[field.key]} onChange={event => update(field, event.target.value)}>{field.options.map(([label, value]) => <option key={`${label}-${value}`} value={value}>{label}</option>)}</select> : field.type === 'textarea' ? <textarea id={`finance-${field.key}`} value={values[field.key]} rows={5} aria-describedby={field.hint ? `hint-${field.key}` : undefined} onChange={event => update(field, event.target.value)} /> : <input id={`finance-${field.key}`} type={field.type} value={values[field.key]} min={field.min} max={field.max} step={field.integer ? 1 : 'any'} onInput={field.type === 'date' ? event => update(field, event.currentTarget.value) : undefined} onChange={event => update(field, event.target.value)} />}
      {field.hint && <small id={`hint-${field.key}`}>{field.hint}</small>}
    </div>;
  }
  return <>
    <div className="calculator-workspace">
      <form aria-label={activeMode.name} className="finance-form" onSubmit={calculate} noValidate>
        <h2>Your inputs</h2>
        {fields.filter(field => !paymentFields.includes(field)).map(renderField)}
        {optionalPayment && <>
          <label className="payment-toggle wide">
            <input type="checkbox" id="include-payment" checked={includePayment}
              onChange={event => {
                setIncludePayment(event.target.checked);
                if (values.lump || error) setDirty(true);
                setError('');
              }} />
            Add a one-time extra payment
          </label>
          {includePayment && paymentFields.map(renderField)}
        </>}
        {tool.id === 'currency-calculator' && <div className="wide"><button type="button" className="chip" disabled={fetching} onClick={loadRate}>{fetching ? 'Loading…' : 'Load reference exchange rate'}</button><p className="input-hint" role="status">{rateStatus || 'The initial 1:1 rate is an example. Enter a rate for the selected pair or fetch a dated reference rate. If a pair is unavailable, enter a rate from your provider.'}</p></div>}
        {error && <p className="form-error wide" id="calculation-error" tabIndex={-1} role="alert">{error}</p>}
        <div className="form-actions wide"><button className="calculate-button" type="submit">Calculate <span aria-hidden="true">→</span></button><button className="reset-button" type="button" onClick={() => { versionRef.current++; requestRef.current?.abort(); setFetching(false); const initial = defaults(activeMode); setAnimate(false); setIncludePayment(false); setValues(initial); setOutput(activeMode.calculate(initial)); setError(''); setDirty(false); setRateStatus(''); }}>Reset</button></div>
      </form>
      <section className="finance-result" aria-label="Calculation results" ref={outputRef} tabIndex={-1}>
        <div className="result-heading">Your results <span>{dirty ? 'Inputs changed' : 'Calculated'}</span></div>
        {dirty && <p className="stale-note" role="status">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" /><path d="M12 7v6m0 4h.01" />
          </svg>
          <span>Click <strong>Calculate</strong> to update these results.</span>
        </p>}
        {output ? <>
          <div className="result-main"><p>{output.label}</p><strong><ResultValue value={output.value} animate={animate} /></strong></div>
          <dl className="result-details">{output.rows.map(([label, value], i) => <div key={`${label}-${i}`}><dt>{label}</dt><dd><ResultValue value={value} animate={animate} /></dd></div>)}</dl>
          {output.chart && <Breakdown values={output.chart} />}
          {output.notes?.map(note => <p key={note} className="result-note">{note}</p>)}
        </> : <p>Check the inputs and calculate again.</p>}
      </section>
    </div>
    {!dirty && output?.table && <section className="financial-section"><h2>{output.table.title}</h2><div className="table-scroll" role="region" aria-label={output.table.title} tabIndex={0}><table className="finance-table"><caption>{output.table.rows.length} rows for {activeMode.name}</caption><thead><tr>{output.table.headers.map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{output.table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div></section>}
    {!dirty && output?.schedule?.length > 0 && <Schedule key={activeMode.id} output={output} />}
    {tool.health ? <p className="estimate-note">These estimates cannot diagnose a condition or determine treatment. Discuss personal results with a qualified healthcare professional.</p> :
      tool.cat==='Finance' && <p className="estimate-note">Estimates use the amounts and assumptions shown. Actual charges, tax treatment and returns can vary. <a href={sitePath('/disclaimer.html')}>Calculation limits</a></p>}
    <CalculatorLearning tool={tool} mode={activeMode} />
    <article className="financial-section explanation">
      <h2>How this calculator works</h2><p>{activeMode.explanation}</p>
      <h3>Formula & method</h3><p className="formula">{activeMode.formula}</p>
      {tool.sources?.length > 0 && <details>
        <summary>Sources</summary>
        {tool.sources.map(source => <p key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.name}</a></p>)}
      </details>}
    </article>
  </>;
}

// Prefer the same decision or measurement over catalog order.
const relatedTopics = [
  'age dd dow sleep',
  'salary take-home-pay tax marriage estate-tax',
  'sales-tax vat currency tax-tip discount percent-off',
  'budget debt-ratio rent salary take-home-pay',
  'margin commission depreciation discount percent-off',
  'auto-loan auto-lease lease boat-loan cash-back-or-low-interest',
  'credit-card credit-card-payoff debt-payoff debt-consolidation repayment',
  'loan personal-loan student-loan business-loan apr interest-rate payment amortization',
  'rental-property rent-vs-buy house-affordability rent down-payment mortgage refinance',
  'heloc home-equity-loan refinance mortgage-payoff',
  'mortgage-amortization mortgage-payoff mortgage mortgage-uk canadian-mortgage fha-loan va-mortgage amortization',
  'irr roi payback-period investment average-return mutual-fund',
  'savings interest compound-interest simple-interest cd inflation',
  'present-value future-value annuity finance bond',
  'gfr body-surface-area bmi healthy-weight',
  'bac body-fat lean-body-mass body-surface-area'
].map(group=>group.split(' '));

export default function FinancialCalculator({ tool, navigate, onBack, catalog }) {
  const [active, setActive] = useState(tool.modes[0]?.id);
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus({preventScroll:true}); }, [tool]);
  const topic = relatedTopics.find(ids=>ids.includes(guideKey(tool)));
  const related = catalog.filter(item=>item.id!==tool.id && !item.directory &&
    (topic ? topic.includes(guideKey(item)) : item.group===tool.group));
  const activeMode = tool.modes.find(item => item.id === active) || tool.modes[0];
  return <div className="financial-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><a href={sitePath(categoryUrl(tool.cat))} onClick={e=>{e.preventDefault(); onBack();}}>{tool.detailed ? 'Everyday calculators' : tool.health ? 'Fitness & health calculators' : 'Financial calculators'}</a><span aria-hidden="true">/</span><span>{tool.name}</span></nav>
    <div className="detail-heading"><span className="eyebrow">{tool.group}</span><h1 ref={heading} tabIndex={-1}>{tool.name}</h1><p>{tool.intro}</p></div>
    {tool.directory ? <section className="financial-section"><h2>Find your property calculator</h2><p>{guideFor(tool).step}</p><div className="faq-item"><h3>{guideFor(tool).question}</h3><p>{guideFor(tool).answer}</p></div><div className="directory-grid">{related.map(item => <ToolLink tool={item} navigate={navigate} key={item.id}><span>{item.ic}</span><strong>{item.name}</strong><small>{item.intro}</small></ToolLink>)}</div></section> : <div className="detail-layout">
      <div className="detail-primary">
        {tool.modes.length > 1 && <div className="mode-tabs" role="tablist" aria-label="Calculation mode">{tool.modes.map(item => <button key={item.id} id={`tab-${item.id}`} role="tab" aria-selected={item.id === active} aria-controls="mode-panel" tabIndex={item.id===active ? 0 : -1}
          onKeyDown={event=>{
            const index=tool.modes.indexOf(item);
            const count=tool.modes.length;
            const target={Home:0,End:count-1,ArrowLeft:(index+count-1)%count,ArrowRight:(index+1)%count}[event.key];
            if (!Number.isInteger(target)) return;
            event.preventDefault();
            const id=tool.modes[target].id;
            setActive(id);
            document.getElementById('tab-'+id)?.focus();
          }} onClick={() => setActive(item.id)}>{item.name}</button>)}</div>}
        <div id="mode-panel" role={tool.modes.length > 1 ? 'tabpanel' : undefined} aria-labelledby={tool.modes.length > 1 ? `tab-${activeMode.id}` : undefined}><CalculatorForm key={activeMode.id} tool={tool} activeMode={activeMode} /></div>
      </div>
      <aside className="related-calculators"><h2>Related calculators</h2>{related.slice(0, 12).map(item => <ToolLink key={item.id} tool={item} navigate={navigate}>{item.name}</ToolLink>)}<button className="text-button" onClick={onBack}>Browse all {tool.detailed ? 'everyday' : tool.health ? 'health' : 'financial'} tools →</button></aside>
    </div>}
  </div>;
}