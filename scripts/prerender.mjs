import { syncInventory } from './inventory.mjs';
import { createServer } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { routes } from '../src/routes.js';
import { crawlFiles } from '../src/crawl.js';
import { prefix } from '../src/base.js';
import { preview } from '../src/seo.js';

const template = await readFile('dist/index.html','utf8');
if (!template.includes('src="' + prefix + '/assets/') || template.includes('/src/main.jsx')) {
  throw Error('Expected the compiled Vite entry point under ' + prefix + '/assets/');
}
const server = await createServer({ mode:"prerender", configFile:false, server:{ middlewareMode:true,watch:null,hmr:false }, appType:'custom', optimizeDeps:{noDiscovery:true} });
try {
  const {render} = await server.ssrLoadModule('/src/prerender.jsx');
  for (const path of [...routes.map(r=>r.path),'/calculators.html','/404.html']) {
    const html = render(template,path);
    await writeFile('dist'+(path==='/'?'/index.html':path),html);
  }
  for (const [path,content] of Object.entries(crawlFiles())) {
    // The preview sitemap is a local release rehearsal and is never advertised to crawlers.
    await writeFile('dist'+path,content);
  }
  await syncInventory();
  console.log(`Rendered ${routes.length} routes plus homepage alias and 404. ${preview?'Demo noindex. Sitemap preview only.':'Public indexing enabled.'}`);
} finally { await server.close(); }
