import { sitePath } from './base.js';
import React, { lazy, Suspense, useEffect, useState } from 'react';
import Sitemap from './Sitemap.jsx';
import InfoPage from './InfoPage.jsx';
import { SiteHeader, SiteFooter } from './SiteLayout.jsx';
import { ToolLink } from './ToolLink.jsx';
import { cards, categories, categoryUrl, byId, byPath, resolveRoute } from './routes.js';
import { updateHead } from './seo.js';
import './finance/finance.css';

const loadDetailed = () => import('./finance/FinancialCalculator.jsx');
function family(loadEngine, loadView = loadDetailed) {
  return lazy(async () => {
    const [tools, {default:View}] = await Promise.all([loadEngine(),loadView()]);
    return {default: props => <View {...props} tool={{...tools.find(t=>t.id===props.tool.id), ...props.tool}}/>};
  });
}
const families = {
  finance:family(()=>import('./finance/index.js').then(m=>m.financialTools)),
  health:family(()=>import('./health/index.js').then(m=>m.healthTools)),
  age:family(()=>import('./everyday/age.js').then(m=>m.everydayTools)),
  legacy:family(()=>import('./calculators.js').then(m=>m.tools),()=>import('./LegacyCalculator.jsx'))
};

const topicPaths = {
  Finance:'M3 4v16h18M6 15l5-5 3 3 7-8m-6 0h6v6',
  Health:'M3 12h5l2-5 4 10 2-5h5M5 9a5 5 0 0 1 7-5 5 5 0 0 1 7 5M5 15l7 6 7-6',
  Math:'M4 7h6M7 4v6M14 7h6M5 15l4 4m0-4-4 4m9-4h6m-6 4h6',
  Everyday:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15l3 3 5-5'
};

const searchTerms = new Map(cards.map(t=>[t.id,[t.name,t.label,t.intro,t.group].join(' ').toLowerCase()]));
function Directory({category,query,navigate}) {
  const term=query.trim().toLowerCase();
  const [,label,intro] = categories[category];
  const list = cards.filter(t => (category === 'All' || t.cat === category) &&
    (!term || searchTerms.get(t.id).includes(term)));
  const groupOf = tool => category === 'All' ? tool.cat : tool.group || 'Bills & tips';
  const groups = category === 'All'
    ? Object.keys(categories).filter(key => key !== 'All')
    : [...new Set(list.map(groupOf))];
  function grid(items) {
    if (!items.length) return <p role="status">No matching calculator. Try a shorter search or clear the search field.</p>;
    if (category === 'All') return <ul className="home-tool-links">
      {items.map(tool => <li key={tool.id}>
        <ToolLink tool={tool} navigate={navigate}>{tool.label}</ToolLink>
      </li>)}
    </ul>;
    return <div className="grid">{items.map(tool =>
      <ToolLink key={tool.id} tool={tool} navigate={navigate} className={tool.family==='legacy'?'tile simple-tile':'tile tile-link'}>
        <span className="em" aria-hidden="true">{tool.ic}</span><b>{tool.name}</b><small>{tool.intro}</small>
      </ToolLink>)}
    </div>;
  }
  return <>
    <div className={'finance-overview'+(category==='Health'?' health-overview':'')}><div>
      {category==='Finance' && <span className="eyebrow">Make the numbers work for you</span>}
      {category==='Health' && <span className="eyebrow">Understand your everyday health numbers</span>}
      <h1>{label}</h1><p>{intro}</p></div>
    </div>
    {list.length > 0 && ['All','Finance','Health'].includes(category) ? groups.map(group=>{
      const items = list.filter(t=>groupOf(t)===group);
      if (!items.length) return null;
      const heading = category === 'All' ? categories[group][1] : group;
      return <section key={group}><div className="group-heading"><h2>
        {category === 'All' && <svg className="topic-icon" aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={topicPaths[group]}/></svg>}
        {heading}
      </h2></div>{grid(items)}</section>;
    }) : grid(list)}
  </>;
}

export default function App({initialUrl, ServerDetail}) {
  const [route,setRoute] = useState(()=>resolveRoute(initialUrl ? new URL(initialUrl,'https://preview.invalid') : window.location));
  const [query,setQuery] = useState('');
  useEffect(()=>{
    function sync() {
      const next = resolveRoute(window.location);
      if (next && sitePath(next.path) !== location.pathname) history.replaceState(null,'',sitePath(next.path));
      setRoute(next);
      setQuery('');
    }
    sync();
    window.addEventListener('hashchange',sync);
    window.addEventListener('popstate',sync);
    return ()=>{ window.removeEventListener('hashchange',sync); window.removeEventListener('popstate',sync); };
  },[]);
  useEffect(()=>{ if (route) updateHead(route); },[route]);
  function visit(next) {
    history.pushState(null,'',sitePath(next.path));
    setRoute(next);
    setQuery('');
    window.scrollTo({top:0});
  }
  const browse = key=>visit(byPath.get(categoryUrl(key)));
  const navigate = id=>visit(byId.get(id));
  const home = ()=>browse('All');
  if (!route) return <main><h1>Page not found</h1><a href={sitePath('/')}>Browse calculators</a></main>;
  const Detail = ServerDetail || families[route.family];
  return <>
    <SiteHeader category={route.cat} onCategory={browse} onHome={home} query={query} onSearch={value=>{
      if (route.cat!=='All') browse('All');
      setQuery(value);
    }}/>
    <main id="main-content" tabIndex={-1}>
      {route.sitemap ? <Sitemap route={route} navigate={navigate}/> : route.info ? <InfoPage id={route.info}/> : route.id ?
        <Suspense key={route.id} fallback={<h1>{route.label}</h1>}>
          <Detail tool={route} catalog={cards.filter(c=>c.cat===route.cat)} navigate={navigate} onBack={()=>browse(route.cat)}/>
        </Suspense> : <Directory category={route.cat} query={query} navigate={navigate}/>}
    </main>
    <SiteFooter onCategory={browse} onHome={home} navigate={navigate}/>
  </>;
}
