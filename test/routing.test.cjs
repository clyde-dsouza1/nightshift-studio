const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Router}=require('../desktop/routing.cjs');
function fixture(){const dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('routing-'));let now=1000000;return {dir,router:new Router(dir,{now:()=>now,maxCatalogAgeMs:1000}),advance:()=>now+=1001};}
const catalog=[{id:'actual-sol',isDefault:true},{id:'actual-luna'},{id:'actual-terra'},{id:'actual-tools',capabilities:{tools:true,reasoning:true,contextLimit:128000},pricing:{inputPerMillion:2,outputPerMillion:8,currency:'USD',source:'synthetic test pricing'}}];
test('catalog discovery preserves actual metadata and distinguishes access, unknown capabilities and prices',()=>{
 const {router}=fixture();router.observeCatalog('codex',catalog);const picked=router.choose({provider:'codex'});
 assert.equal(picked.model,'actual-sol');assert.equal(picked.pricing,null);assert.equal(picked.capabilities.tools,null);assert.equal(picked.capabilities.contextLimit,null);assert.equal(picked.costEstimate,null);assert.equal(picked.access,'not-yet-verified');
 const tool=router.choose({provider:'codex',settings:{model:'actual-tools'},requiresTools:true});assert.equal(tool.capabilities.contextLimit,128000);assert.equal(tool.pricing.inputPerMillion,2);assert.equal(tool.access,'not-yet-verified');
 assert.throws(()=>router.observeCatalog('codex',[{id:'duplicate'},{id:'duplicate'}]),/duplicate/);assert.throws(()=>router.observeCatalog('random',[]),/provider/);assert.throws(()=>router.observeCatalog('codex',[{id:''}]),/identifier/);
});
test('explicit choices stay stable; only opt-in light text work selects an observed fast tier',()=>{
 const {router}=fixture();router.observeCatalog('codex',catalog);
 for(const complexity of ['light','intermediate','high'])assert.equal(router.choose({provider:'codex',settings:{model:'actual-terra'},complexity}).model,'actual-terra');
 assert.equal(router.choose({provider:'codex',settings:{autoRoute:true,model:'actual-sol'},complexity:'light'}).model,'actual-luna');
 assert.equal(router.choose({provider:'codex',settings:{autoRoute:true,model:'actual-sol',fastModel:'actual-terra'},complexity:'light'}).reason,'explicit-fast');
 for(const complexity of ['intermediate','high'])assert.equal(router.choose({provider:'codex',settings:{autoRoute:true},complexity}).model,'actual-sol');
 assert.equal(router.choose({provider:'codex',settings:{autoRoute:true},complexity:'light',requiresTools:true}).model,'actual-sol');
 assert.equal(router.choose({provider:'codex',settings:{autoRoute:true},complexity:'light',excludeModels:['actual-luna']}).model,'actual-terra');
 assert.throws(()=>router.choose({provider:'codex',settings:{model:'invented-model'}}),/unavailable/);assert.throws(()=>router.choose({provider:'codex',settings:{autoRoute:true,fastModel:'missing'},complexity:'light'}),/fast model/);
 router.observeCatalog('openai',[{id:'catalog-gpt-x',capabilities:{tools:false}}]);assert.throws(()=>router.choose({provider:'openai',requiresTools:true}),/no tool support/);
});
test('missing, stale and refreshed catalogs never invent a fallback identifier',()=>{
 const {router,advance}=fixture();assert.throws(()=>router.choose({provider:'anthropic'}),/Refresh/);router.observeCatalog('codex',catalog);advance();assert.throws(()=>router.choose({provider:'codex'}),/stale/);assert.equal(router.summary().catalogs[0].stale,true);
 router.observeCatalog('codex',[]);assert.throws(()=>router.choose({provider:'codex'}),/No discovered/);router.observeCatalog('codex',[{id:'new-actual-model'}]);assert.equal(router.choose({provider:'codex'}).model,'new-actual-model');assert.throws(()=>router.choose({provider:'codex',settings:{model:'actual-sol'}}),/unavailable/);
});
test('atomic persistent counters enforce task caps and a single explicit validation escalation',()=>{
 const {router,dir}=fixture();router.observeCatalog('codex',catalog);router.reserve({provider:'codex',model:'actual-luna',taskId:'t',maxCallsPerTask:2});
 const target=router.escalate({provider:'codex',settings:{model:'actual-sol'},fromModel:'actual-luna',taskId:'t',validationFailed:true});assert.equal(target.model,'actual-sol');assert.equal(target.reason,'validation-escalation');
 assert.throws(()=>router.escalate({provider:'codex',fromModel:'actual-luna',taskId:'t',validationFailed:true}),/already escalated/);
 const restored=new Router(dir,{now:()=>1000000});assert.equal(restored.summary().tasks.t.calls,1);restored.reserve({provider:'codex',model:'actual-sol',taskId:'t',maxCallsPerTask:8});assert.throws(()=>restored.reserve({provider:'codex',model:'actual-sol',taskId:'t',maxCallsPerTask:8}),/budget/);
 assert.throws(()=>router.reserve({provider:'codex',model:'invented',taskId:'new'}),/undiscovered/);assert.throws(()=>router.reserve({provider:'codex',model:'actual-sol',taskId:'new',maxCallsPerTask:9}),/1–8/);assert.throws(()=>router.reserve({provider:'codex',model:'actual-sol',taskId:'__proto__'}),/task ID/);
 assert.throws(()=>router.escalate({provider:'codex',fromModel:'actual-luna',taskId:'new',validationFailed:true,requiresTools:true}),/silently retried/);assert.throws(()=>router.escalate({provider:'codex',fromModel:'actual-luna',taskId:'new'}),/validation failure/);assert.throws(()=>router.escalate({provider:'codex',fromModel:'actual-sol',taskId:'new',validationFailed:true}),/distinct primary/);
 assert.deepEqual(fs.readdirSync(dir),['model-registry.json']);
});
test('performance records use actual outcomes and usage; unknown cost remains null',()=>{
 const {router,dir}=fixture();router.observeCatalog('openai',catalog);
 router.recordOutcome({provider:'openai',model:'actual-sol',status:'completed',durationMs:100,usage:{input_tokens:100,output_tokens:50},taskId:'t'});
 router.recordOutcome({provider:'openai',model:'actual-sol',status:'failed',durationMs:300,errorClass:'network'});
 let summary=router.summary();assert.equal(summary.performance[0].averageDurationMs,200);assert.equal(summary.performance[0].reliability,.5);assert.equal(summary.performance[0].lastOutcomes[0].cost,null);assert.equal(summary.catalogs[0].models[0].access,'inference-succeeded');
 router.recordOutcome({provider:'openai',model:'actual-tools',status:'completed',durationMs:50,usage:{input_tokens:1000000,output_tokens:500000}});assert.deepEqual(router.summary().performance[1].lastOutcomes[0].cost,{amount:6,currency:'USD',source:'synthetic test pricing'});
 router.recordOutcome({provider:'openai',model:'actual-tools',status:'completed',usage:{input_tokens:100,output_tokens:50,input_tokens_details:{cached_tokens:30}}});assert.equal(router.summary().performance[1].lastOutcomes[1].cost,null);
 assert.equal(new Router(dir).summary().performance[0].successes,1);assert.throws(()=>router.recordOutcome({provider:'openai',model:'missing',status:'completed'}),/undiscovered/);
});
test('damaged registry is never overwritten and failed atomic writes leave the old state intact',()=>{
 const {router,dir}=fixture();router.observeCatalog('codex',catalog);const before=fs.readFileSync(router.file,'utf8'),rename=fs.renameSync;
 try{fs.renameSync=()=>{throw Error('synthetic disk failure');};assert.throws(()=>router.observeCatalog('codex',[{id:'replacement'}]),/disk failure/);}finally{fs.renameSync=rename;}
 assert.equal(fs.readFileSync(router.file,'utf8'),before);assert.equal(router.summary().catalogs[0].models[0].id,'actual-sol');assert.deepEqual(fs.readdirSync(dir),['model-registry.json']);fs.writeFileSync(path.join(dir,'model-registry.json'),'broken');assert.throws(()=>new Router(dir),/could not be read/);assert.equal(fs.readFileSync(router.file,'utf8'),'broken');
});
