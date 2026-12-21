import config from './site-config.json' with { type: 'json' };

// Only the local development server runs at the root by default.
const local = typeof __CALCHUB_LOCAL__ !== 'undefined' && __CALCHUB_LOCAL__;
const override = import.meta.env?.VITE_SITE_URL || (typeof process !== 'undefined' && process.env.VITE_SITE_URL);
export const siteUrl = local ? '' : override || config.origin || 'https://drupalninja1.github.io/calchub/';
export const prefix = siteUrl ? new URL(siteUrl).pathname.replace(/\/$/, '') : '';
export const sitePath = path => prefix + path;
export const routePath = path => prefix && path.startsWith(prefix + '/') ? path.slice(prefix.length) : path;
