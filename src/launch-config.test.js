import test from 'node:test';
import assert from 'node:assert/strict';
import { launchErrors } from './launch-config.js';
import template from './site-config.production.example.json' with {type:'json'};
import { cards } from './catalog.js';

test('incomplete launch details keep previews out of search',()=>{
  const valid={...template, publicDetailsConfirmed:true,demo:false, policiesReviewed:true, origin:'https://192.0.2.1',
    owner:'Test fixture',email:'test@192.0.2.1',policyDate:'2026-01-01',
    hostingProvider:'Test fixture',hostingPrivacyUrl:'https://192.0.2.1/privacy',
    contactRetention:'Test fixture',logRetention:'Test fixture'};
  assert.deepEqual(launchErrors(valid),[]);
  for(const key of Object.keys(template).filter(k=>k!=='name')){
    assert.ok(launchErrors({...valid,[key]:template[key]}).length,key);
  }
  for (const key of Object.keys(valid).filter(k=>k!=='name')) {
    const incomplete={...valid};
    delete incomplete[key];
    assert.ok(launchErrors(incomplete).length,key);
    assert.ok(launchErrors({...valid,[key]:'   '}).length,key);
  }
  assert.ok(launchErrors({...valid,policyDate:'2999-01-01'}).length);
  for(const origin of ['https://drupalninja1.github.io','https://drupalninja1.github.io.','https://drupalninja1.github.io/calchub/','http://192.0.2.1','https://192.0.2.1/preview','https://example.com','https://127.0.0.1']){
    assert.ok(launchErrors({...valid,origin}).length,origin);
  }
  assert.ok(launchErrors({...valid,policyDate:'2026-02-30'}).length);
});

test('financial directory summarizes the intended tasks',()=>{
  for(const [slug,topic] of Object.entries({salary:/pay rate|salary/i,tax:/income tax/i,investment:/portfolio|invest/i})){
    const card=cards.find(c=>c.path==='/'+slug+'-calculator.html');
    assert.match(card.intro,topic);
    assert.doesNotMatch(card.intro,/mortgage/i);
  }
});
