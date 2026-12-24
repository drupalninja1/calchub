import { sitePath } from './base.js';
import React, { memo } from 'react';
import { exampleFor } from './learning.js';
import { guideFor } from './guides.js';

export function Guide({tool, steps, features, comparison}) {
  const guide = guideFor(tool);
  return <section className="financial-section learning-section">
    <h2>How to use {tool.label}</h2>
    <ol>{steps.map((step,i) => <li key={i}>{step}</li>)}</ol>
    <h3>Key features</h3><p>{features}</p>
    <h3>Frequently asked questions</h3>
    <div className="faq-item"><h4>{guide.question}</h4><p>{guide.answer}</p></div>
    {comparison ? <div className="faq-item"><h4>{comparison.question}</h4><p>{comparison.answer}</p></div> :
    <div className="faq-item"><h4>How can I check the {tool.label} example?</h4>
      <p>Enter the sample values shown below in the same mode and press Calculate. Reset restores the original form defaults. {tool.modes?.length > 1 && 'Changing modes starts a new calculation with its own defaults.'}</p></div>}
    <p><a href={sitePath('/editorial-policy.html')}>Calculation and editorial policy</a> · <a href={sitePath('/contact.html')}>Report a correction</a></p>
  </section>;
}
export default memo(function CalculatorLearning({ tool, mode }) {
  const {inputs,output,context,comparison} = exampleFor(mode,tool);
  const features = [output.label, ...output.rows.slice(0,4).map(([label])=>label), output.table?.title,
    output.schedule?.length && 'Detailed schedule with CSV export'].filter(Boolean);
  return <>
    <Guide tool={tool} comparison={comparison} steps={[
      tool.modes.length > 1 ? 'Select a mode for your question. The example uses '+mode.name+'.' : 'Start with '+inputs[0][0]+'.',
      guideFor(tool).step,
      'Enter the remaining values and press Calculate. Look for “'+output.label+'” in your results.'
    ]} features={features.join(' · ')} />
    <section className="financial-section learning-section">
      <h2>Example: {tool.name.replace(/ Calculator$/, '')}</h2>
      <p>Sample inputs for {mode.name}</p>
      {context && <p>{context}</p>}
      <dl className="example-inputs">{inputs.map(([label,value],i) => <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {output.rows.length>0 && <><h3>Reading the sample result</h3>
        <ul>{output.rows.slice(0,3).map(([label,value],i)=><li key={i}>{label} <strong>{value}</strong></li>)}</ul></>}
      <p className="sample-answer">{output.label}: <strong>{output.value}</strong></p>
    </section>
  </>;
});
