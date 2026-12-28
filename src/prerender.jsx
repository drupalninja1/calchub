import { sitePath } from './base.js';
import React from 'react';
import { renderToString, renderToStaticMarkup } from 'react-dom/server';
import App from './App.jsx';
import FinancialCalculator from './finance/FinancialCalculator.jsx';
import LegacyCalculator from './LegacyCalculator.jsx';
import { financialTools } from './finance/index.js';
import { healthTools } from './health/index.js';
import { everydayTools } from './everyday/age.js';
import { tools } from './calculators.js';
import { byPath, resolveRoute } from './routes.js';
import { metadata } from './seo.js';

const engines = { finance:financialTools, health:healthTools, age:everydayTools, legacy:tools };
function ServerDetail(props) {
  const {tool} = props;
  const View = tool.family==='legacy' ? LegacyCalculator : FinancialCalculator;
  return <View {...props} tool={{...engines[tool.family].find(t=>t.id===tool.id), ...tool}}/>;
}
function Head({route}) {
  const {title,url,tags,schema} = metadata(route);
  return <>
    <title>{title}</title>
    <link rel="canonical" href={url}/>
    {Object.entries(tags).map(([key,value])=>key.startsWith('og:') ?
      <meta key={key} property={key} content={value}/> : <meta key={key} name={key} content={value}/>)}
    <script id="page-schema" type="application/ld+json" dangerouslySetInnerHTML={{__html:schema}}/>
  </>;
}
export function render(template,path) {
  const route = byPath.get(path) || resolveRoute(new URL(path,'https://preview.invalid'));
  if (!route) return template.replace(/<script type="module"[^>]*><\/script>/g,'')
    .replace('</head>','<title>Page not found | CalculatorLinks</title><meta name="robots" content="noindex"></head>')
    .replace('<div id="root"></div>','<main><h1>Page not found</h1><a href="' + sitePath('/') + '">Browse calculators</a></main>');
  const head = renderToStaticMarkup(<Head route={route}/>);
  const body = renderToString(<App initialUrl={route.path} ServerDetail={ServerDetail}/>);
  const calendar = route.family==='age' || route.group==='Pregnancy & fertility' ? ` data-calendar="${new Date().toDateString()}"` : '';
  return template.replace('</head>',()=>head+'</head>').replace('<div id="root"></div>',()=>
    `<div id="root" data-path="${route.path}"${calendar}>${body}</div><noscript>Enable JavaScript to change inputs and calculate.</noscript>`);
}
