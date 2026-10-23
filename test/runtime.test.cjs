const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {EventEmitter}=require('node:events'),{PassThrough,Writable}=require('node:stream');
const {CodexClient,discoverCodex}=require('../desktop/codex-client.cjs'),{Runtime}=require('../desktop/runtime.cjs'),{Store}=require('../desktop/store.cjs');
const dir=()=>fs.mkdtempSync(require('./helpers.cjs').tempPrefix('runtime-'));
function server(handler){const launches=[],killed=[];return {launches,killed,options:{discover:()=>'/fixture/codex.exe',requestTimeout:100,kill:p=>{if(p){killed.push(p);p.stdin.destroy();p.stdout.destroy();p.stderr.destroy();}},launch:()=>{const p=new EventEmitter();p.stdout=new PassThrough();p.stderr=new PassThrough();p.send=m=>p.stdout.write(JSON.stringify(m)+'\n');p.stdin=new Writable({write(chunk,_enc,cb){for(const line of chunk.toString().trim().split('\n')){const m=JSON.parse(line);queueMicrotask(()=>handler?handler(m,p):m.id&&p.send({id:m.id,result:{}}));}cb();}});launches.push(p);return p;}}};}
function fixture(handler){const fake=server(handler),store=new Store(dir());store.put('projects',{id:'p',name:'fixture',folderPath:'',status:'active'});const runtime=new Runtime(store,{isDestroyed:()=>false,webContents:{send:()=>{}}},null,null,{...fake.options,dialog:{}});return {runtime,store,...fake};}
test('Codex discovery finds installed native runtime with stale desktop PATH; rejects command shims and recovers after install',()=>{
 const root=dir(),bin=path.join(root,'OpenAI','Codex','bin','new-version');fs.mkdirSync(bin,{recursive:true});const options={env:{LOCALAPPDATA:root},platform:'win32',run:()=>({stdout:'C:\\missing\\codex.cmd'})};assert.equal(discoverCodex(options),undefined);const exe=path.join(bin,'codex.exe');fs.writeFileSync(exe,'fixture');assert.equal(discoverCodex(options),exe);
});
test('Codex initializes once for concurrent callers, uses current app version, and reconnects after exit without replaying requests',async()=>{
 const fake=server(),client=new CodexClient(fake.options);await Promise.all([client.start(),client.start()]);assert.equal(fake.launches.length,1);const proc=client.proc;await client.request('model/list',{});proc.emit('exit',1);assert.equal(client.initialized,false);await client.start();assert.equal(fake.launches.length,2);proc.emit('exit',0);assert.equal(client.proc,fake.launches[1]);client.close();assert.equal(client.pending.size,0);
});
test('missing executable and failed initialization can be checked again without restarting the app',async()=>{
 let present=false;const fake=server(),client=new CodexClient({...fake.options,discover:()=>present?'/fixture/codex.exe':null});await assert.rejects(client.start(),/not found/);present=true;await client.start();assert.equal(client.initialized,true);client.close();
 let fail=true;const other=server((m,p)=>{if(m.id)p.send(fail?{id:m.id,error:{message:'bad initialize'}}:{id:m.id,result:{}})}),retry=new CodexClient(other.options);await assert.rejects(retry.start(),/bad initialize/);fail=false;await retry.start();assert.equal(other.launches.length,2);retry.close();
});
test('hung and malformed RPC responses reject pending work, kill worker and permit a fresh connection',async()=>{
 let block=false;const fake=server((m,p)=>{if(m.id&&!block)p.send({id:m.id,result:{}})}),client=new CodexClient({...fake.options,requestTimeout:20});await client.start();block=true;await assert.rejects(client.request('turn/start',{}),/timed out/);assert.equal(client.pending.size,0);assert.equal(client.proc,null);block=false;await client.start();const pending=client.request('blocked',{});client.proc.stdout.write('not json\n');await assert.rejects(pending,/unreadable/);client.close();
});
test('aborting a pending RPC clears timers and listeners instead of leaving a busy worker',async()=>{
 const fake=server((m,p)=>{if(m.method==='initialize')p.send({id:m.id,result:{}})}),client=new CodexClient(fake.options);await client.start();const controller=new AbortController(),pending=client.request('thread/start',{}, {signal:controller.signal});controller.abort();await assert.rejects(pending,/Task stopped/);assert.equal(client.pending.size,0);assert.equal(client.proc,null);
});
function replies(m,p){let result={};if(m.method==='account/read')result={account:{type:'chatgpt'}};if(m.method==='config/read')result={config:{mcp_servers:{fixture:{required:true}}}};if(m.method==='thread/start')result={thread:{id:'t'},model:'fixture-model'};if(m.id)p.send({id:m.id,result});}
test('runtime handles final-only replies, thread event isolation and passes explicit text-only config',async()=>{
 let threadParams;const f=fixture((m,p)=>{if(m.method==='thread/start')threadParams=m.params;replies(m,p);if(m.method==='turn/start'){p.send({method:'item/agentMessage/delta',params:{threadId:'wrong',delta:'ignored'}});p.send({method:'item/completed',params:{threadId:'t',item:{type:'agentMessage',text:'A final café reply'}}});p.send({method:'turn/completed',params:{threadId:'t',turn:{status:'completed'}}});}});
 try{const response=await f.runtime.run('p','nagi','discuss','hello');assert.equal(response.text,'A final café reply');assert.equal(threadParams.config['features.shell_tool'],false);assert.equal(threadParams.config['mcp_servers.fixture.enabled'],false);assert.equal(f.runtime.busy,false);}finally{f.runtime.close();f.store.close();}
});
test('stop and turn timeout both release busy state even without a completion event',async()=>{
 let started;const ready=new Promise(r=>started=r),f=fixture((m,p)=>{replies(m,p);if(m.method==='turn/start'){p.send({method:'turn/started',params:{threadId:'t',turn:{id:'turn'}}});started();}});
 try{const running=f.runtime.run('p','nagi','discuss','hello');await ready;await f.runtime.stop();const result=await running;assert.equal(result.status,'interrupted');assert.equal(f.runtime.busy,false);assert.equal(f.runtime.proc,null);await assert.rejects(f.runtime.infer('p','nagi','hello',{timeout:15}),/timed out/);assert.equal(f.runtime.active,null);}finally{f.runtime.close();f.store.close();}
});
test('approval prompts are declined outside implementation and repeated model cursors are rejected',async()=>{
 const f=fixture((m,p)=>{if(m.method==='model/list')p.send({id:m.id,result:{data:[],nextCursor:'same'}});else replies(m,p);});
 try{await assert.rejects(f.runtime.models('codex'),/repeated/);let sent;f.runtime.reply=(id,result)=>sent={id,result};await f.runtime.receive({id:8,method:'item/fileChange/requestApproval',params:{}});assert.equal(sent.result.decision,'decline');}finally{f.runtime.close();f.store.close();}
});
test('an approval dialog cannot approve a different turn after the original request ended',async()=>{
 const f=fixture();try{await f.runtime.start();let finish;f.runtime.dialog={showMessageBox:()=>new Promise(r=>finish=r)};f.runtime.active={mode:'implement'};let decision;f.runtime.reply=(_id,result)=>decision=result.decision;const request=f.runtime.receive({id:9,method:'item/commandExecution/requestApproval',params:{command:'fixture'}});f.runtime.active={mode:'implement'};finish({response:1});await request;assert.equal(decision,'decline');f.runtime.active=null;}finally{f.runtime.close();f.store.close();}
});
test('Hana review is cancelled if the source note changes during inference',async()=>{
 const f=fixture();try{const note={id:'n',projectId:'p',scope:'project',audience:'shared',version:1,title:'idea',body:'original'};f.store.put('notes',note);f.runtime.infer=async()=>{f.store.put('notes',{...note,body:'owner edit',version:2});return {status:'completed',text:JSON.stringify({interpretation:'old review',conflicts:[],nextSteps:[]})}};const review=await f.runtime.reviewNote('p','n');assert.equal(review.status,'cancelled');assert.equal(f.store.loadAll().notes[0].body,'owner edit');assert.equal(f.runtime.busy,false);}finally{f.runtime.close();f.store.close();}
});
