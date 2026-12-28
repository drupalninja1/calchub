import { sitePath } from './base.js';
import MoneyInput from './finance/MoneyInput.jsx';
import { examples, methods, checks } from './legacy-examples.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { Guide } from './CalculatorLearning.jsx';
import { guideFor, guideKey } from './guides.js';
import { cards, categories, categoryUrl } from './routes.js';
import { ToolLink } from './ToolLink.jsx';

export function initialValues(tool) {
  return Object.fromEntries(tool.fields.map(([key, , value]) => [
    key, Array.isArray(value) ? (Array.isArray(value[0]) ? value[0][1] : value[0]) : value,
  ]));
}

export default function Calculator({ tool, onBack, navigate }) {
  const guide = guideFor(tool);
  const [question,answer]=checks[tool.id];
  const [ready,setReady] = useState(false);
  useEffect(()=>setReady(true),[]);
  const [values, setValues] = useState(() => initialValues(tool));
  const [revision, setRevision] = useState(0);
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus({preventScroll:true}); }, []);
  const result = useMemo(() => {
    if (!ready) return '';
    if (Object.values(values).some(value => !String(value).trim())) return 'Please fill in all fields.';
    try {
      return DOMPurify.sanitize(tool.calc(values));
    } catch (err) {
      if (err.message.startsWith("Enter up to")) return err.message;
      return 'Please check your inputs and try again.';
    }
  }, [tool, values, revision, ready]);

  return <><section className="panel" aria-labelledby="calculator-title">
    <a aria-label={"Back to "+categories[tool.cat][1]} className="back" href={sitePath(categoryUrl(tool.cat))} onClick={e=>{e.preventDefault();onBack();}}>← {categories[tool.cat][1]}</a>
    <h1 id="calculator-title" ref={heading} tabIndex={-1} style={{ margin: 0 }}><span aria-hidden="true">{tool.ic}</span> {tool.label}</h1>
    <p className="sub" style={{ margin: '2px 0 0' }}>{tool.intro}</p>
    <div className="form">
      {tool.fields.map(([key, label, defaultValue, type]) => {
        const options = Array.isArray(defaultValue) ? defaultValue : null;
        const numeric = typeof defaultValue === 'number' || (options && Array.isArray(options[0]) && typeof options[0][1] === 'number');
        const props = {
          id: `f_${key}`,
          value: values[key],
          onChange: event => {
            const value = event.target.value;
            setValues(previous => ({ ...previous, [key]: numeric && value !== '' ? Number(value) : value }));
          },
        };
        return <div key={key}>
          <label htmlFor={props.id}>{label}</label>
          {tool.id === 'tax' && key === 'amt' ? <MoneyInput {...props} currency="USD"/> : options ? <select {...props}>
            {options.map(option => {
              const [text, value] = Array.isArray(option) ? option : [option, option];
              return <option key={value} value={value}>{text}</option>;
            })}
          </select> : <input {...props} type={type || (numeric ? 'number' : 'text')} step={numeric ? 'any' : undefined} />}
        </div>;
      })}
    </div>
    {['pw', 'rnd'].includes(tool.id) && <button className="chip" onClick={() => setRevision(value => value + 1)}>Generate again</button>}
    <div className="res" aria-live="polite" aria-atomic="true" dangerouslySetInnerHTML={{ __html: result }} />
    {tool.id === 'tax' && <p className="estimate-note">Tax and tip both use the original bill. Check the taxable amount and any service charges on your receipt.</p>}
    {['sleep','wc','dew'].includes(tool.id) && <p className="estimate-note">This is a planning estimate. It cannot assess personal health or determine safe exposure.</p>}
  </section>
  <Guide tool={tool} comparison={{question,answer}} steps={[guide.step, 'Check '+tool.fields.map(f=>f[1]).join(', ')+'.',
    ['pw','rnd'].includes(tool.id) ? 'Choose Generate again for another result.' : 'Read the updated result below the inputs as you edit.']} features={tool.desc}/>
  <section className="financial-section"><h2>How this calculator works</h2>
    <p className="formula">{methods[tool.id]}</p>
    <h3>Example</h3><p>{examples[tool.id]}</p></section>
  <nav className="financial-section related-calculators related-inline" aria-label="Related calculators"><h2>Related calculators</h2>
    {guide.links.map(key => <ToolLink key={key} tool={cards.find(c=>guideKey(c)===key)} navigate={navigate}/>)}
  </nav></>;
}

