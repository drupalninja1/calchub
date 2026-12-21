import { sitePath } from './base.js';
import React from 'react';
import { cards, categories, routes } from './routes.js';
import { ToolLink } from './ToolLink.jsx';

const groups = Object.entries(categories).filter(([key]) => key !== 'All')
  .map(([key,[path,label]]) => ({
    key, path, label,
    items: cards.filter(tool => tool.cat === key).sort((a,b) => a.label.localeCompare(b.label,'en'))
  }));

export default function Sitemap({route,navigate}) {
  return <article className="sitemap">
    <div className="finance-overview" id="sitemap-top">
      <div><h1>{route.label}</h1><p>{route.intro}</p></div>
    </div>
    <nav aria-label="Sitemap sections" className="sitemap-nav">
      <a href={sitePath('/')}>All calculators</a>
      {groups.map(({key,label}) => <a key={key} href={'#section-'+key}>{label}</a>)}
      <a href="#site-information">Website information</a>
    </nav>
    {groups.map(({key,label,path,items}) => <section key={key} id={'section-'+key}>
      <div className="group-heading"><h2><a href={sitePath(path)}>{label}</a></h2><a href="#sitemap-top">Back to top ↑</a></div>
      <ul className="home-tool-links">
        {items.map(tool => <li key={tool.id}><ToolLink tool={tool} navigate={navigate}>{tool.label}</ToolLink></li>)}
      </ul>
    </section>)}
    <section id="site-information">
      <div className="group-heading"><h2>Website information</h2><a href="#sitemap-top">Back to top ↑</a></div>
      <ul className="home-tool-links">
        {routes.filter(r=>r.info).map(r=><li key={r.path}><a href={sitePath(r.path)}>{r.label}</a></li>)}
      </ul>
    </section>
  </article>;
}
