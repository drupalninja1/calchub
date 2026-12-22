import { defineConfig } from 'vite';
import { readFile } from 'node:fs/promises';
import { cards, aliases } from './src/catalog.js';

import { prefix } from './src/base.js';

export default defineConfig(({command,isPreview}) => ({
  base: command === 'build' || isPreview ? prefix + '/' : '/',
  appType:'mpa',
  plugins: [{
    name:'calculator-pages',
    // Ship directory cards without pulling every calculator engine into the entry chunk.
    transform(code,id,options) {
      if (!options?.ssr && id.endsWith('/src/catalog.js')) {
        return {code:`export const cards=${JSON.stringify(cards)}, aliases=${JSON.stringify(aliases)};`,map:null};
      }
    },
    configureServer(server) {
      server.middlewares.use(async (req,res,next)=>{
        const {pathname:path, search} = new URL(req.url,'http://localhost');
        // Accept bookmarks from the GitHub Pages build on the local server.
        if (prefix && path.startsWith(prefix + '/')) {
          res.writeHead(302, { Location: '/' + path.slice(prefix.length).replace(/^\/+/, '') + search });
          return res.end();
        }
        if (req.method!=='GET' || !(path==='/' || path.endsWith('.html') || ['/robots.txt','/sitemap.xml'].includes(path))) return next();
        try {
          const { crawlFiles } = await server.ssrLoadModule('/src/crawl.js');
          if (path==='/robots.txt' || path==='/sitemap.xml') {
            res.setHeader('Content-Type',path.endsWith('.xml')?'application/xml':'text/plain');
            return res.end(crawlFiles()[path]);
          }
          const {render} = await server.ssrLoadModule('/src/prerender.jsx');
          const html = render(await readFile('index.html','utf8'),req.url);
          if (html.includes('<h1>Page not found</h1>')) res.statusCode=404;
          res.setHeader('Content-Type','text/html; charset=utf-8');
          res.end(await server.transformIndexHtml(path,html));
        } catch (error) { next(error); }
      });
    }
  }]
}));
