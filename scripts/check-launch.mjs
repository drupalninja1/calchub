import config from '../src/site-config.json' with { type: 'json' };
const errors = [];
if (config.demo) errors.push('Set demo to false after replacing demo identity and reviewing the policies.');
if (!config.owner || /demo|replace|example/i.test(config.owner)) errors.push('Enter the real public operator name.');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email) || /example\.(com|org|net)/i.test(config.email)) errors.push('Enter a real working contact email.');
try { const url = new URL(config.origin); if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || /localhost|127\.0\.0\.1|example\.(com|org|net)/.test(url.hostname)) throw Error(); } catch { errors.push('Set origin to the real HTTPS domain, without a path or query.'); }
if (!config.hostingProvider || !config.hostingPrivacyUrl || !config.logRetention || !config.contactRetention) errors.push('Complete hosting and contact-data privacy details.');
if (!config.policiesReviewed) errors.push('Review policies against the actual service and set policiesReviewed to true.');
if (errors.length) { console.error('Production configuration is incomplete:\n' + errors.map(e => `- ${e}`).join('\n')); process.exitCode = 1; }
else console.log('Public identity and domain configuration passed. Review DEPLOYMENT.md before uploading.');
