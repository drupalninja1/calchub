import { sitePath } from './base.js';
import React from 'react';
import { config, pages } from './site-pages.js';
import { categories } from './routes.js';
import './content.css';

const topics = {
 Finance: 'Compare mortgage payments, loan costs and savings plans.',
 Health: 'Explore running pace, body measurements and energy estimates.',
 Math: 'Work with percentages, fractions, geometry and statistics.',
 Everyday: 'Calculate age, count days between dates and convert units.'
};
export default function InfoPage({ id }) {
 const page = pages[id];
 return <article className="info-page"><span className="eyebrow">CalcHub information</span><h1>{page.title}</h1><p className="info-intro">{page.intro}</p>
 {config.demo && <p className="demo-notice">Demo preview: owner and contact details are samples. They will be replaced before public launch.</p>}
 {id === 'about' && <section>
   <h2>Explore our calculators</h2>
   <ul className="about-topics">{Object.entries(topics).map(([key,description]) =>
     <li key={key}><a href={sitePath(categories[key][0])}>{categories[key][1]}</a><p>{description}</p></li>
   )}</ul>
 </section>}
 {page.sections.map(([heading, text]) => <section key={heading}><h2>{heading}</h2><p>{text}</p></section>)}
 {id === 'about' && <section>
   <h2>Help us improve CalcHub</h2>
   <p>If an answer looks wrong, <a href={sitePath('/contact.html')}>report a calculation issue</a> with the page link and sample numbers. Leave out personal financial or medical information. Our <a href={sitePath('/editorial-policy.html')}>editorial policy</a> explains how we handle corrections.</p>
 </section>}
 {id === 'contact' && <section><h2>Email</h2>{config.demo ? <p><strong>{config.email}</strong> — demo only; do not send messages to this address.</p> : <a href={`mailto:${config.email}`}>{config.email}</a>}</section>}
 {id === 'privacy' && <p><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">How Google uses information from partner sites</a></p>}
 <nav className="info-links" aria-label="Website information">{Object.entries(pages).filter(([key]) => key !== id).map(([key, item]) => <a key={key} href={sitePath(`/${key}.html`)}>{item.title}</a>)}</nav>
 </article>;
}
