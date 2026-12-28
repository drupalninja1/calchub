import { launchErrors } from './launch-config.js';
import { categories } from './routes.js';
import { config } from './site-pages.js';

import { siteUrl } from './base.js';
export const origin = siteUrl ? siteUrl.replace(/\/$/, '') : config.origin ? new URL(config.origin).origin : 'http://127.0.0.1:4173';
export const preview = launchErrors(config).length > 0;
export const imagePath = '/calculatorlinks-calculators.png';
export function metadata(route) {
  const { label, intro, path } = route;
  const title = label.includes('CalculatorLinks') ? label : label + ' | CalculatorLinks';
  const url = origin + path;
  const image = origin + imagePath;
  const organization = { '@type':'Organization', '@id':origin+'/#organization', name:config.name, url:origin+'/' };
  const site = { '@type':'WebSite', '@id':origin+'/#website', name:config.name, url:origin+'/', publisher:{'@id':organization['@id']} };
  const page = {'@type':route.info==='about'?'AboutPage':route.info==='contact'?'ContactPage':'WebPage',
    '@id':url+'#page', url, name:label, description:intro, inLanguage:'en-US', isPartOf:{'@id':site['@id']}};
  const graph = [organization,site,page];
  if (route.id) {
    const [parent,name] = categories[route.cat];
    graph.push({ '@type':'BreadcrumbList', itemListElement:[[name,origin+parent],[label,url]].map(([name,item],i) =>
      ({ '@type':'ListItem', position:i+1, name, item })) });
    if (!route.directory) page.mainEntity={'@id':url+'#calculator'};
    if (!route.directory) graph.push({ '@type':'WebApplication','@id':url+'#calculator', name:label, url, description:intro,
      applicationCategory:'UtilitiesApplication', operatingSystem:'Any', isPartOf:{'@id':site['@id']} });
  }
  const alt = 'CalculatorLinks online calculators for finance, health, math and everyday tasks';
  return { title, url, tags:{
    description:intro, robots:preview ? 'noindex,follow' : 'index,follow',
    'og:title':title, 'og:description':intro, 'og:url':url, 'og:type':'website', 'og:site_name':config.name,
    'og:image':image, 'og:image:width':'1200', 'og:image:height':'630', 'og:image:alt':alt,
    'twitter:card':'summary_large_image', 'twitter:title':title, 'twitter:description':intro,
    'twitter:image':image, 'twitter:image:alt':alt
  }, schema:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c') };
}

export function updateHead(route) {
  const {title,url,tags,schema} = metadata(route);
  document.title = title;
  function ensure(selector, tag, attributes) {
    let el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement(tag);
      for (const [key,value] of Object.entries(attributes)) el.setAttribute(key,value);
      document.head.append(el);
    }
    return el;
  }
  ensure('link[rel="canonical"]','link',{rel:'canonical'}).href = url;
  for (const [key,value] of Object.entries(tags)) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    ensure(`meta[${attr}="${key}"]`,'meta',{[attr]:key}).content = value;
  }
  ensure('#page-schema','script',{id:'page-schema',type:'application/ld+json'}).textContent = schema;
}
