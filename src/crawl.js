import {routes} from './routes.js';
import {origin,preview} from './seo.js';

export function crawlFiles() {
  const locations = routes.map(({path})=>`  <url><loc>${origin}${path}</loc></url>`);
  return {
    '/robots.txt': 'User-agent: *\nAllow: /\n'+(preview?'':`Sitemap: ${origin}/sitemap.xml\n`),
    '/sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locations.join('\n')}\n</urlset>\n`
  };
}
