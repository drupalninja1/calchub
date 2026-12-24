import { preview as start } from 'vite';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { prefix, sitePath, routePath } from '../src/base.js';
import { routes, cards, byPath, resolveRoute, categoryUrl } from '../src/routes.js';
import { origin, preview, imagePath } from '../src/seo.js';
import { config } from '../src/site-pages.js';

const htmlText = text => text.replace(/<!--.*?-->|<[^>]+>/gs,'').replaceAll('&quot;','"')
  .replaceAll('&#x27;',"'").replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&').trim();
function one(html,pattern,path) {
  const matches = [...html.matchAll(pattern)];
  assert.equal(matches.length,1,path+' expected one '+pattern);
  return htmlText(matches[0][1]);
}
const server = await start({base:prefix+'/',configFile:false,appType:'mpa',preview:{host:'127.0.0.1',port:0}});
const base = 'http://127.0.0.1:'+server.httpServer.address().port+prefix;
async function get(path) {
  const response = await fetch(base+path,{redirect:'manual'});
  assert.equal(response.status,200,path);
  return response.text();
}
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
  assert.match(robots,/User-agent: \*\s+Allow: \//);
  assert.doesNotMatch(robots,/Disallow:/i);
  if (!preview) assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'));
  assert.match(sitemap,/^<\?xml .*<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">.*<\/urlset>\s*$/s);
  assert.deepEqual([...sitemap.matchAll(/<url><loc>([^<]+)<\/loc><\/url>/g)].map(m=>m[1]),routes.map(r=>origin+r.path));
  for (const route of routes) {
    const {path,label,intro} = route;
    const html = await get(path);
    assert.doesNotMatch(html,/calculator\.net|View the reference calculator|Reference &amp; assumptions/i,path);
    if (route.id && !route.directory && route.family !== 'legacy') {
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
  assert.equal((await fetch(base+'/does-not-exist.html')).status,404);
  assert.match(await get('/bmi-calculator.html'),/22\.9 kg/);
  assert.ok((await get('/contact.html')).includes('mailto:'+config.email));
  const report = ['# CalculatorLink route inventory','','Generated from the initial HTML of '+rows.length+' canonical routes. The homepage alias and 404 are excluded.','','| Route | SEO title | Meta description |','|---|---|---|',...rows.map(row=>'| '+row.map(s=>s.replaceAll('|','\\|')).join(' | ')+' |')];
  await writeFile('SEO-ROUTES.md',report.join('\n')+'\n');
  console.log('Verified '+rows.length+' HTTP pages, '+cards.length+' catalog entries, '+[...links.values()].flat().length+' internal links, metadata, schema fields, sitemap and robots. '+(preview?'Demo noindex.':'Public indexable.'));
} finally { await server.close(); }
