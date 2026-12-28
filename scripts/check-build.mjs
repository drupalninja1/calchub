import { financialTools } from '../src/finance/index.js';
import { healthTools } from '../src/health/index.js';
import { everydayTools } from '../src/everyday/age.js';
import { guideFor } from '../src/guides.js';
import { checks, examples, methods } from '../src/legacy-examples.js';
import { exampleFor } from '../src/learning.js';
import { syncInventory } from './inventory.mjs';
import { preview as start } from 'vite';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { prefix, sitePath, routePath } from '../src/base.js';
import { routes, cards, byPath, resolveRoute, categoryUrl } from '../src/routes.js';
import { origin, preview, imagePath } from '../src/seo.js';
import { config } from '../src/site-pages.js';

const engines = new Map([...financialTools,...healthTools,...everydayTools].map(tool=>[tool.id,tool]));
const htmlText = text => text.replace(/<!--.*?-->|<[^>]+>/gs,'').replaceAll('&quot;','"')
  .replaceAll('&#x27;',"'").replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&').trim();
function one(html,pattern,path) {
  const matches = [...html.matchAll(pattern)];
  assert.equal(matches.length,1,path+' expected one '+pattern);
  return htmlText(matches[0][1]);
}
if(process.argv.includes('--pages-preview')){
  assert.equal(config.demo,true);
  assert.equal(preview,true);
  assert.equal(origin,'https://drupalninja1.github.io/calchub');
  assert.equal(prefix,'/calchub');
}
if(process.argv.includes('--release')){
  assert.equal(preview,false,'Release cannot be a preview');
  assert.match(new URL(config.origin).hostname,/\.[a-z][a-z0-9-]+$/i,'Release requires a custom DNS hostname');
}
if(!preview){
  assert.equal(config.demo,false);
  assert.equal(origin,new URL(config.origin).origin);
  assert.equal(prefix,'');
}
const server = await start({base:prefix+'/',configFile:false,appType:'mpa',preview:{host:'127.0.0.1',port:0}});
const base = 'http://127.0.0.1:'+server.httpServer.address().port+prefix;
async function get(path) {
  const response = await fetch(base+path,{redirect:'manual'});
  assert.equal(response.status,200,path);
  return response.text();
}
await syncInventory(true);
assert.equal(new Set(cards.map(c=>c.intro.trim().toLowerCase())).size,cards.length,'Repeated card intro');
const rows = [], links = new Map(), bodies = new Set();
const titles = new Set(), descriptions = new Set(), headings = new Set();
const files = new Set(await readdir('dist/assets'));
const htmlFiles = (await readdir('dist')).filter(x=>x.endsWith('.html'));
assert.equal(htmlFiles.length,routes.length+2);
try {
  for (const file of [...[...files].map(name=>'/assets/'+name), '/favicon.ico', '/apple-touch-icon.png', imagePath]) {
    const response = await fetch(base + file, {redirect:'manual'});
    assert.equal(response.status,200,file);
    const type = response.headers.get('content-type') || '';
    assert.match(type,file.endsWith('.js') ? /javascript/ : file.endsWith('.css') ? /text\/css/ : /image\//,file);
    const bytes = await response.arrayBuffer();
    assert.ok(bytes.byteLength,file);
    if (file.endsWith('.css')) {
      for (const [,url] of new TextDecoder().decode(bytes).matchAll(/url\(["']?(\/[^"')]+)["']?\)/g)) {
        assert.ok(url.startsWith(prefix+'/assets/') && files.has(url.split('/').pop()),url);
      }
    }
  }
  for (const file of htmlFiles) {
    const html = await readFile('dist/'+file,'utf8');
    assert.ok(!html.includes('/src/main.jsx'),file);
    if(!preview && file!=='404.html'){
      assert.doesNotMatch(html,/\bnoindex\b|https?:\/\/[^/" ]*\.github\.io(?:\/|")/i,file);
      assert.equal((html.match(/<meta [^>]*name=["']robots["']/gi)||[]).length,1,file);
      assert.equal((html.match(/<link [^>]*rel=["']canonical["']/gi)||[]).length,1,file);
    }
    for (const [,url] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
      assert.ok(url.startsWith(prefix+'/'),file+' '+url);
    }
    assert.ok(html.includes('href="'+sitePath('/apple-touch-icon.png')+'"'),file);
    if (file !== '404.html') assert.match(html,/<script type="module"[^>]+src="[^"]+\.js"/,file);
  }
  const image = await readFile('dist'+imagePath);
  assert.equal(image.readUInt32BE(16),1200);
  assert.equal(image.readUInt32BE(20),630);
  const sitemap = await get('/sitemap.xml');
  const robots = await get('/robots.txt');
  if(!preview){
    const configured=new URL(config.origin).origin;
    assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/gs)].map(m=>m[1]),routes.map(r=>configured+r.path));
    assert.equal(robots.trim(),'User-agent: *\nAllow: /\nSitemap: '+configured+'/sitemap.xml');
    const privacy=htmlText(await get('/privacy.html'));
    for(const key of ['hostingProvider','hostingPrivacyUrl','logRetention','contactRetention','policyDate'])
      assert.ok(privacy.includes(config[key]),'Missing policy disclosure '+key);
    assert.ok(htmlText(await get('/about.html')).includes(config.owner));
  }
  assert.match(robots,/User-agent: \*\s+Allow: \//);
  assert.doesNotMatch(robots,/Disallow:/i);
  if (preview) assert.doesNotMatch(robots,/^Sitemap:/im);
  if (!preview) assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'));
  assert.match(sitemap,/^<\?xml .*<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">.*<\/urlset>\s*$/s);
  assert.deepEqual([...sitemap.matchAll(/<url><loc>([^<]+)<\/loc><\/url>/g)].map(m=>m[1]),routes.map(r=>origin+r.path));
  for (const route of routes) {
    const {path,label,intro} = route;
    const html = await get(path);
    assert.doesNotMatch(html,/calculator\.net|View the reference calculator|Reference &amp; assumptions/i,path);
    if (route.id && !route.directory) {
      assert.match(html,/<p class="formula">[^<]+/,path);
      assert.ok(html.includes('How this calculator works'),path);
    }
    const head = html.split('</head>')[0];
    const title = one(head,/<title>(.*?)<\/title>/g,path);
    const canonical = one(head,/<link rel="canonical" href="([^"]+)"/g,path);
    const meta = name=>one(head,new RegExp('<meta (?:name|property)="'+name+'" content="([^"]+)"','g'),path);
    const description = meta('description');
    const h1 = one(html,/<h1[^>]*>(.*?)<\/h1>/gs,path);
    assert.ok(h1.endsWith(label),path+' '+h1);
    assert.ok(title.includes(label),path);
    assert.equal(description,intro,path);
    assert.equal(canonical,origin+path,path);
    assert.equal(meta('robots'),preview?'noindex,follow':'index,follow',path);
    assert.equal(meta('og:url'),canonical);
    assert.equal(meta('twitter:card'),'summary_large_image');
    for (const prefix of ['og:','twitter:']) {
      assert.equal(meta(prefix+'title'),title);
      assert.equal(meta(prefix+'description'),description);
      assert.equal(meta(prefix+'image'),origin+imagePath);
      assert.ok(meta(prefix+'image:alt'));
    }
    const schema = JSON.parse(one(head,/<script id="page-schema" type="application\/ld\+json">(.*?)<\/script>/gs,path));
    assert.equal(schema['@context'],'https://schema.org');
    const graph = Object.fromEntries(schema['@graph'].map(n=>[n['@type'],n]));
    assert.equal(graph.WebSite.url,origin+'/');
    const page=graph.WebPage || graph.AboutPage || graph.ContactPage;
    assert.equal(page.url,canonical,path);
    assert.equal(page.description,description,path);
    assert.equal(page.isPartOf['@id'],graph.WebSite['@id']);
    if (graph.WebApplication) assert.equal(page.mainEntity['@id'],graph.WebApplication['@id']);
    if (!preview) assert.ok(!head.includes('drupalninja1.github.io'),path);
    assert.equal(new Set(schema['@graph'].map(x=>x['@type'])).size,schema['@graph'].length);
    assert.equal(graph.Organization.name,config.name);
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,path+' duplicate id');
    for(const [,id] of html.matchAll(/<label[^>]* for="([^"]+)"/g)) assert.ok(ids.includes(id),path+' missing control '+id);
    for(const [,img] of html.matchAll(/<img ([^>]+)>/g)) {
      assert.match(img,/alt="[^"]*"/);
      assert.match(img,/width="\d+"/);
      assert.match(img,/height="\d+"/);
    }
    assert.equal(graph.WebSite.publisher['@id'],graph.Organization['@id']);
    assert.ok(!graph.FAQPage);
    assert.equal(!!graph.WebApplication,!!route.id && !route.directory);
    const main = html.split('<main ')[1].split('</main>')[0];
    const body = htmlText(main);
    if ((route.cat && !route.id && route.cat!=='All') || route.directory) {
      const expected=cards.filter(c=>route.directory ? c.group===route.group && !c.directory : c.cat===route.cat);
      const seenCards=new Set();
      for(const [,href,contents] of main.matchAll(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gs)){
        const match=contents.match(/<small>(.*?)<\/small>/s);
        if(!match) continue;
        const card=byPath.get(routePath(href));
        assert.ok(expected.includes(card),path+' unexpected card '+href);
        assert.equal(htmlText(match[1]),card.intro,href);
        assert.ok(htmlText(contents).includes(card.name),href);
        assert.ok(!seenCards.has(href),'Duplicate card '+href);
        seenCards.add(href);
      }
      assert.equal(seenCards.size,expected.length,path+' card count');
    }
    assert.equal((head.match(/application\/ld\+json/g)||[]).length,1,path);
    assert.equal(page['@id'],canonical+'#page');
    assert.equal(page.name,label);
    assert.equal(graph.Organization.url,origin+'/');
    if (route.sitemap) {
      for (const entry of routes) {
        if (!entry.sitemap) assert.ok(main.includes('href="'+sitePath(entry.path)+'"'), 'Missing sitemap link '+entry.path);
      }
    }
    for (const [set,key] of [[titles,title],[descriptions,description],[headings,h1],[bodies,body]]) {
      assert.ok(key && !set.has(key),'Empty or duplicate at '+path);
      set.add(key);
    }
    if (route.id) {
      const trail = graph.BreadcrumbList.itemListElement;
      assert.deepEqual(trail.map(i=>i.item),[origin+categoryUrl(route.cat),canonical]);
      assert.deepEqual(trail.map(i=>i.position),[1,2]);
      assert.equal(trail[1].name,label);
      assert.ok(body.includes(description),path);
      if (!route.directory) {
        if(['Finance','Health'].includes(route.cat)) assert.ok(main.includes('class="estimate-note"'),path);
        const guide=guideFor(route);
        const engine=engines.get(route.id);
        assert.equal(!!engine,route.family!=='legacy',path);
        const mode=engine?.modes[0];
        const sample=mode && exampleFor(mode,engine);
        assert.ok(body.includes(guide.step),path+' instructions');
        assert.equal(one(main,/<p class="formula">(.*?)<\/p>/gs,path),mode ? mode.formula : methods[route.id],path);
        if(sample){
          assert.equal(one(main,/<p class="sample-answer">(.*?)<\/p>/gs,path),
            sample.output.label+': '+sample.output.value,path+' calculated sample');
        } else {
          assert.equal(one(main,/<h3>Example<\/h3><p>(.*?)<\/p>/gs,path),examples[route.id],path);
        }
        const faqs=[...main.matchAll(/<div class="faq-item"><h4>(.*?)<\/h4><p>(.*?)<\/p>/gs)]
          .map(m=>[htmlText(m[1]),htmlText(m[2])]);
        assert.deepEqual(faqs[0],[guide.question,guide.answer],path);
        if(!sample) assert.deepEqual(faqs[1],checks[route.id],path);
        else if(sample.comparison) assert.deepEqual(faqs[1],[sample.comparison.question,sample.comparison.answer],path);
        const related=[...main.matchAll(/<(?:nav|aside) class="[^"]*\brelated-calculators\b[^"]*"[^>]*>([\s\S]+?)<\/(?:nav|aside)>/g)];
        assert.equal(related.length,1,path+' related section');
        const section=related[0][1];
        assert.ok(htmlText(section).length>20,path+' missing related content');
        const destinations=[...section.matchAll(/href="([^"]+)"/g)].map(m=>routePath(m[1]));
        assert.ok(destinations.length>=2 && new Set(destinations).size===destinations.length,path);
        for(const dest of destinations) assert.ok(dest!==path && byPath.get(dest)?.id,path+' related '+dest);
        assert.ok(main.includes('class="sample-answer"') || /<h3>Example<\/h3><p>[^<]+/.test(main),path);
        assert.equal(graph.WebApplication.url,canonical);
        assert.equal(graph.WebApplication.description,description);
        assert.equal(graph.WebApplication.name,label);
        for (const marker of ['How to use','<ol>','Key features','Frequently asked questions','<div class="faq-item"><h4>','Example','Related calculators']) {
          assert.ok(main.includes(marker),path+' missing '+marker);
        }
        assert.equal((main.match(/class="faq-item"/g)||[]).length,2,path);
        assert.doesNotMatch(main,/<summary>(?!Sources<)/,path);
        assert.match(main,/<(input|select|textarea)\b/);
        assert.ok(body.split(/\s+/).length>90,path+' review copy');
      }
    }
    const targets = [];
    for (const [,href] of html.matchAll(/<a [^>]*href="([^"]*)"/g)) {
      if (/^(https?:|mailto:)/.test(href)) continue;
      if (href.startsWith('#')) {assert.ok(html.includes('id="'+href.slice(1)+'"'),path);continue;}
      assert.ok(href.startsWith(prefix+'/') && byPath.has(routePath(href)),path+' links to '+href);
      targets.push(routePath(href));
    }
    for (const [,file] of html.matchAll(/(?:src|href)="\/assets\/([^"]+)"/g)) assert.ok(files.has(file),file);
    assert.ok(head.includes('src="'+sitePath('/assets/')),path+' missing script base');
    assert.ok(head.includes('href="'+sitePath('/favicon.ico')+'"'),path+' missing favicon');
    for (const [,url] of head.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)) {
      assert.ok(url.startsWith(prefix+'/assets/') && files.has(url.split('/').pop()),url);
    }
    links.set(path,targets);
    rows.push([path,title,description]);
  }
  assert.equal(categoryUrl('All'),'/');
  assert.equal(categoryUrl('Finance'),'/financial-calculator.html');
  for (const card of cards) assert.ok(links.get('/').includes(card.path),card.path);
  const seen = new Set(['/']);
  for (const path of seen) for (const target of links.get(path)) seen.add(target);
  assert.equal(seen.size,routes.length,'Orphan pages');
  for (const c of cards) {
    assert.ok(links.get(categoryUrl(c.cat)).includes(c.path),c.path);
    assert.equal(resolveRoute(new URL('/#'+c.id,origin)).path,c.path);
  }
  assert.equal(resolveRoute(new URL('/#age',origin)).path,'/age-calculator.html');
  assert.equal(resolveRoute(new URL('/?category=Math',origin)).path,'/math-calculators.html');
  assert.ok((await get('/calculators.html')).includes('rel="canonical" href="'+origin+'/"'));
  assert.match(await get('/404.html'),/content="noindex"/);
  const alias=await get('/calculators.html');
  const home=await get('/');
  assert.equal(alias.split('</head>')[0],home.split('</head>')[0],'homepage alias metadata');
  const missing=await get('/404.html');
  assert.doesNotMatch(missing,/rel="canonical"|property="og:url"|application\/ld\+json/);
  assert.match(missing,/<title>Page not found \| CalculatorLinks<\/title>/);
  assert.equal((await fetch(base+'/does-not-exist.html')).status,404);
  assert.match(await get('/bmi-calculator.html'),/22\.9 kg/);
  assert.ok((await get('/contact.html')).includes('mailto:'+config.email));
  const report = ['# CalculatorLinks route inventory','','Generated from the initial HTML of '+rows.length+' canonical routes. The homepage alias and 404 are excluded.','','| Route | SEO title | Meta description |','|---|---|---|',...rows.map(row=>'| '+row.map(s=>s.replaceAll('|','\\|')).join(' | ')+' |')];
  await writeFile('SEO-ROUTES.md',report.join('\n')+'\n');
  console.log('Verified '+rows.length+' HTTP pages, '+cards.length+' catalog entries, '+[...links.values()].flat().length+' internal links, metadata, schema fields, sitemap and robots. '+(preview?'Demo noindex.':'Public indexable.'));
} finally { await server.close(); }
