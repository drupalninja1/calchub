import {readFile,writeFile} from 'node:fs/promises';
import {routes,cards} from '../src/routes.js';

const count = fn => routes.filter(fn).length;
const calc = count(r=>r.id&&!r.directory);
const directories = count(r=>r.directory);
const categories = count(r=>!r.id&&r.cat);
const info = count(r=>r.info);
const maps = count(r=>r.sitemap);
const breakdown = ['Finance','Health','Math','Everyday'].map(cat=>
  cat+' '+count(r=>r.cat===cat && r.id && !r.directory)).join(', ');
if (new Set(routes.map(r=>r.path)).size!==routes.length ||
    calc+directories+categories+info+maps!==routes.length || calc+directories!==cards.length)
  throw Error('Unexpected or duplicate route. Review the inventory groups.');

export const summary = '**'+routes.length+' canonical routes** including '+calc+' calculators ('+
  breakdown+'), '+directories+' real estate directory, '+categories+' main directories including home, '+
  info+' information pages and '+maps+' HTML sitemap. The homepage alias and 404 are separate.';
const marker = /<!-- inventory -->[\s\S]*?<!-- end inventory -->/;
export async function syncInventory(checkOnly=false) {
  for (const file of ['README.md','SEO-AUDIT.md','DEPLOYMENT.md','LOCAL-AUDIT.md']) {
    const source=await readFile(file,'utf8');
    if(!marker.test(source)) throw Error('Missing inventory marker in '+file);
    const block=['<!-- inventory -->',summary,'<!-- end inventory -->'].join(source.includes('\r\n')?'\r\n':'\n');
    const next=source.replace(marker,block);
    if(next===source) continue;
    if(checkOnly) throw Error('Stale route inventory in '+file+'. Run npm run build.');
    await writeFile(file,next);
  }
}
