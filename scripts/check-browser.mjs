// Optional local Chromium smoke test. Only the test server injects the error listener.
import {createServer} from 'node:http';
import {readFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import assert from 'node:assert/strict';
import {prefix,routePath} from '../src/base.js';
import {routes} from '../src/routes.js';

async function check(routes,base) {
  const errors = [];
  window.issue = message=>errors.push(message);
  const wait = ms=>new Promise(resolve=>setTimeout(resolve,ms));
  async function until(test) {
    for(let i=0;i<120;i++){ if(test()) return; await wait(25); }
    throw Error('timeout');
  }
  const frame = document.createElement('iframe');
  frame.width = 360;
  frame.height = 780;
  document.body.append(frame);
  let count = 0, testedModes = 0;
  for (const [path,label,family,directory] of routes) {
    try {
      await new Promise(resolve=>{frame.onload=resolve;frame.src=base+path;});
      if (family && !directory) {
        await new Promise(resolve=>{frame.onload=resolve;frame.contentWindow.location.reload();});
      }
      const doc=frame.contentDocument;
      const el=selector=>doc.querySelector(selector);
      await until(()=>el('h1')?.textContent.includes(label) && el('button.mobile-menu-toggle'));
      await wait(50);
      const brand=el('.site-header .site-brand');
      if(!brand.querySelector('img')?.naturalWidth || brand.textContent!=='CalculatorLinks') throw Error('brand');
      if(Math.abs(brand.getBoundingClientRect().top-el('.theme-toggle').getBoundingClientRect().top)>15) throw Error('mobile header wrapped');
      el('.mobile-menu-toggle').click();
      await until(()=>el('.mobile-menu-toggle').ariaExpanded==='true');
      el('.mobile-menu-toggle').click();
      if (family==='legacy') await until(()=>el('.res')?.textContent.length);
      else if (family && !directory) {
        const tabs = [...doc.querySelectorAll('[role=tab]')];
        for (const tab of tabs.length ? tabs : [null]) {
          if (tab) tab.click();
          await wait(50);
          const name = tab?.innerText || label;
          const original = el('.result-main')?.innerText;
          if (path === '/mortgage-calculator.html') {
            const toggle=el('#include-payment');
            const hidden=()=>!toggle.checked && !el('#finance-lump') && !el('#finance-lumpPeriod');
            if (!hidden()) throw Error('Optional payment shown by default');
            toggle.click();
            await until(()=>el('#finance-lump') && el('#finance-lumpPeriod'));
            const set = Object.getOwnPropertyDescriptor(frame.contentWindow.HTMLInputElement.prototype,'value').set;
            for(const [id,amount] of [['lump','10000'],['lumpPeriod','8']]){
              const field=el('#finance-'+id);
              field.focus();
              await wait(25);
              set.call(field,amount);
              field.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));
              field.blur();
              await wait(25);
            }
            const interest=()=>el('.result-details').textContent;
            el('.calculate-button').click();
            await until(()=>interest().includes('$326,647.60'));
            toggle.click();
            await until(hidden);
            el('.calculate-button').click();
            await until(()=>interest().includes('$370,682.20') && !el('.stale-note'));
            toggle.click();
            await until(()=>el('#finance-lump'));
            el('.reset-button').click();
            await until(hidden);
          }
          const input = el('.dollar-field input');
          const before = input?.value;
          if (input) {
            input.focus();
            await wait(25);
            if (input.value !== before.replaceAll(',','') && Number(input.value)!==Number(before.replaceAll(',',''))) throw Error(name+' focus');
            const setter = Object.getOwnPropertyDescriptor(frame.contentWindow.HTMLInputElement.prototype,'value').set;
            if (path === '/personal-loan-calculator.html' && tab === (tabs[0] ?? null)) {
              setter.call(input, '110000');
              input.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));
              input.blur();
              await wait(40);
              if (el('.result-main').innerText !== original) throw Error('Premature result update');
              // Chrome's virtual clock advances timers without driving compositor frames.
              const win = frame.contentWindow;
              const {requestAnimationFrame, cancelAnimationFrame} = win;
              win.requestAnimationFrame = cb => win.setTimeout(()=>cb(win.performance.now()),16);
              win.cancelAnimationFrame = id => win.clearTimeout(id);
              try {
                el('.calculate-button').click();
                await wait(150);
                if (!frame.contentWindow.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                  const visible = el('.result-main strong [aria-hidden]')?.textContent;
                  const amount = Number(visible?.replace(/[$,]/g,''));
                  if (!(amount > 1110.21 && amount < 1221.23)) throw Error('Intermediate payment '+visible);
                  if (!el('.result-details dd [aria-hidden]')) throw Error('No breakdown animation');
                }
                await until(()=>el('.result-main strong').textContent==='$1,221.23');
              } finally {
                win.requestAnimationFrame = requestAnimationFrame;
                win.cancelAnimationFrame = cancelAnimationFrame;
              }
              el('.reset-button').click();
              await wait(40);
              input.focus();
              await wait(25);
            }
            setter.call(input, String(Number(input.value)+1));
            input.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));
            input.blur();
            await wait(25);
            if (input.value===before) throw Error(name+' edit');
          }
          el('.reset-button').click();
          await wait(25);
          if (input && input.value!==before) throw Error(name+' reset');
          el('.calculate-button').click();
          await wait(50);
          if (!original || el('.form-error') || el('.result-main')?.innerText!==original) throw Error(name+' calculation');
          if(doc.documentElement.scrollWidth>doc.documentElement.clientWidth+1) throw Error(name+' overflow');
          testedModes++;
        }
      }

      if(doc.documentElement.scrollWidth>doc.documentElement.clientWidth+1) throw Error('overflow '+doc.documentElement.scrollWidth);
      if(doc.querySelectorAll('h1').length!==1 || !doc.title.includes(label) || !el('link[rel=canonical]').href.endsWith(path)) throw Error('head');
      if(path==='/math-calculators.html'){
        el('a[href="'+base+'/percentage-calculator.html"]').click();
        await until(()=>el('.res')?.textContent.includes('30.00') && doc.title.startsWith('Percentage'));
        if(!el('meta[property="og:url"]').content.endsWith('/percentage-calculator.html')) throw Error('stale OG');
        frame.contentWindow.history.back();
        await until(()=>doc.title.startsWith('Math calculators'));
      }
      if (!el('footer .brand-icon')?.naturalWidth) throw Error('footer logo');
      for (const width of [768,1440]) {
        frame.width=width;
        const root=doc.documentElement;
        if(root.scrollWidth>root.clientWidth+1) throw Error('overflow at '+width);
        const nav=el('.primary-navigation');
        if(!nav.offsetWidth) throw Error('navigation at '+width);
        if(!el('footer a[href$="contact.html"]')) throw Error('contact link');
      }
      frame.width=360;
      count++;
    } catch (e) { frame.width=360; errors.push(path+' '+e.message); }
  }
  frame.remove();
  document.body.textContent=JSON.stringify({count,testedModes,errors});
  document.title='finished';
}
const server=createServer(async(req,res)=>{
  try {
    const rawPath=new URL(req.url,'http://localhost').pathname;
    const path=routePath(rawPath);
    if(rawPath===prefix+'/apple-touch-icon.png') {
      res.setHeader('Content-Type','image/png');
      return res.end(await readFile('dist/apple-touch-icon.png'));
    }
    if(rawPath==='/check') {
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end('<!doctype html><body><script>('+check.toString()+')('+JSON.stringify(routes.map(r=>[r.path,r.label,r.family,r.directory]))+','+JSON.stringify(prefix)+')</script>');
    }
    if(!rawPath.startsWith(prefix+'/') || !/^\/(?:assets\/[\w.-]+|[\w-]+\.html)?$/.test(path)){res.writeHead(404);return res.end();}
    let bytes=await readFile('dist'+(path==='/'?'/index.html':path));
    if(!path.startsWith('/assets/')){
      bytes=bytes.toString().replace('<head>','<head><script>window.onerror=m=>parent.issue(location.pathname+" "+m);console.error=(...args)=>parent.issue(location.pathname+" "+args.join(" "));</script>');
      res.setHeader('Content-Type','text/html; charset=utf-8');
    } else res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript');
    res.end(bytes);
  } catch { res.writeHead(404);res.end(); }
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try {
  const profile=await mkdtemp(join(tmpdir(),'calculatorlinks-check-'));
  const {stdout}=await promisify(execFile)(process.env.CHROME_BIN || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    ['--headless','--disable-background-networking','--no-first-run','--disable-extensions','--user-data-dir='+profile,'--dump-dom','--virtual-time-budget=240000','http://127.0.0.1:'+server.address().port+'/check'],
    {windowsHide:true,timeout:120000,maxBuffer:4000000});
  assert.ok(stdout.includes('<title>finished</title>'),stdout.slice(-450));
  const report=JSON.parse(stdout.match(/<body>(.*)<\/body>/s)[1]);
  console.log(report.testedModes+' modes checked. ',report.count+' pages passed at 360, 768 and 1440px. '+report.errors.length+' browser errors.',report.errors.slice(0,10));
  assert.equal(report.errors.length,0);
  assert.equal(report.count,routes.length);
} finally {server.close();}

