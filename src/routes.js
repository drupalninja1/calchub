import { routePath } from './base.js';
import { cards, aliases } from './catalog.js';
import { pages } from './site-pages.js';
export { cards };
export const categories = {
  Finance: ['/financial-calculator.html', 'Financial calculators', 'Explore mortgages, loans, savings, retirement and taxes. Clear inputs, useful breakdowns, and detailed schedules—all in one place.'],
  Health: ['/fitness-and-health-calculator.html', 'Fitness & health calculators', 'Explore body measurements, nutrition, exercise and pregnancy dates. See the method behind every estimate.'],
  All: ['/', 'All calculators', 'Find financial, fitness, math and everyday tools in one searchable directory, from mortgage payments to calendar dates.'],
  Math: ['/math-calculators.html', 'Math calculators', 'Solve equations, simplify fractions, compare statistics and work with geometry, percentages and number systems.'],
  Everyday: ['/everyday-calculators.html', 'Everyday calculators', 'Count days, convert units, estimate household costs or check grades with calculators for everyday tasks.']
};
export const categoryUrl = key => categories[key][0];
export const routes = [
  {path:'/sitemap.html', sitemap:true, label:'Sitemap', intro:'Browse calculators alphabetically within each category, jump to a tool or find CalculatorLinks policies and contact information.'},
  ...Object.entries(categories).map(([cat,[path,label,intro]]) => ({path,label,intro,cat})),
  ...cards,
  ...Object.entries(pages).map(([info,p]) => ({info,path:'/'+info+'.html',label:p.title,intro:p.intro}))
];
export const byPath = new Map(routes.map(r => [r.path,r]));
export const byId = new Map(cards.map(c => [c.id,c]));
export function resolveRoute(location) {
  const pathname = routePath(location.pathname);
  const hash = location.hash.slice(1);
  const legacy = byId.get(aliases[hash] || hash);
  if (legacy) return legacy;
  const key = new URLSearchParams(location.search).get('category');
  if (pathname === '/' && Object.hasOwn(categories,key)) return byPath.get(categoryUrl(key));
  if (['/calculators.html','/index.html'].includes(pathname)) return byPath.get('/');
  return byPath.get(pathname) || null;
}
