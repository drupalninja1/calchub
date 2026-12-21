import React, { useState } from 'react';

export default function MoneyInput({currency, value, ...props}) {
  const [editing, setEditing] = useState(false);
  const symbol = new Intl.NumberFormat('en-US',{style:'currency',currency})
    .formatToParts(0).find(part=>part.type==='currency').value;
  return <div className="dollar-field" style={{'--money-padding':(18+symbol.length*11)+'px'}}>
    <span aria-hidden="true">{symbol}</span>
    <input {...props} type={editing ? 'number' : 'text'} inputMode="decimal" step="any"
      value={editing || value === '' ? value : value.toLocaleString('en-US',{maximumFractionDigits:20})}
      onFocus={()=>setEditing(true)} onBlur={()=>setEditing(false)} />
  </div>;
}
