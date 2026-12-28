import {cp,mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {routes} from '../src/routes.js';

// TEST-NET-1 is reserved for documentation. All HTTP requests go to loopback.
const host='https://192.0.2.1';
const dir=await mkdtemp(resolve('.release-test-'));
try {
  for(const name of ['src','public','scripts','index.html','vite.config.js','package.json',
    'README.md','SEO-AUDIT.md','DEPLOYMENT.md','LOCAL-AUDIT.md']) await cp(name,resolve(dir,name),{recursive:true});
  const path=resolve(dir,'src/site-config.json');
  const fixture=JSON.parse(await readFile(path,'utf8'));
  Object.assign(fixture,{publicDetailsConfirmed:true,demo:false,policiesReviewed:true,origin:host,policyDate:'2026-01-01',
    owner:'Test fixture',email:'check@192.0.2.1',hostingProvider:'Test fixture',
    hostingPrivacyUrl:host+'/privacy',logRetention:'Test fixture',contactRetention:'Test fixture'});
  await writeFile(path,JSON.stringify(fixture));
  function run(...args) {
    execFileSync(process.execPath,args,{cwd:dir,stdio:'inherit'});
  }
  run('scripts/check-launch.mjs');
  run(resolve('node_modules/vite/bin/vite.js'),'build');
  run('scripts/prerender.mjs');
  run('scripts/check-build.mjs');
  for(const route of routes){
    const html=await readFile(resolve(dir,'dist',route.path.slice(1)||'index.html'),'utf8');
    assert.ok(html.includes('content="index,follow"'),route.path);
    assert.ok(!html.includes('drupalninja1.github.io'),route.path);
    assert.ok(html.includes('rel="canonical" href="'+host+route.path+'"'),route.path);
  }
  console.log('Isolated public-mode checks passed for '+routes.length+' canonical routes.');
} finally {
  await rm(dir,{recursive:true,force:true});
}
