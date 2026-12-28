import config from '../src/site-config.json' with { type: 'json' };
import { demoUrl } from '../src/base.js';
import assert from 'node:assert/strict';

const demo = config.demo === true;
const expected = demo ? demoUrl : config.origin;
assert.ok(expected && process.env.PAGES_URL, 'Missing Pages destination or release origin');
assert.equal(process.env.PAGES_URL.replace(/\/$/, ''), expected.replace(/\/$/, ''),
  'Pages destination mismatch. Demo builds may only publish to the GitHub project URL. Check Pages settings and site-config.json.');
console.log(demo ? 'preview' : 'release');
