import config from './site-config.json' with { type: 'json' };

// Only the local development server runs at the root by default.
const local = import.meta.env?.DEV && import.meta.env.MODE !== 'prerender';
const override = import.meta.env?.VITE_SITE_URL || (typeof process !== 'undefined' && process.env.VITE_SITE_URL);
// A planned domain must not move demo assets out of the Pages project path.
export const demoUrl = 'https://drupalninja1.github.io/calchub/';
export const siteUrl = local ? '' : config.demo === true ? demoUrl : config.origin || override || demoUrl;
export const prefix = siteUrl ? new URL(siteUrl).pathname.replace(/\/$/, '') : '';
export const sitePath = path => prefix + path;
export const routePath = path => prefix && path.startsWith(prefix + '/') ? path.slice(prefix.length) : path;
