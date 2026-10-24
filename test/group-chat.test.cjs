const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Store}=require('../desktop/store.cjs'),{StudioEngine}=require('../desktop/engine.cjs');
const {GroupChat,validateTurn,recipients,transcript,appendOwner}=require('../desktop/group-chat.cjs');
function fixture(t){const dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('group-chat-')),store=new Store(dir);store.put('projects',{id:'p',name:'General work',status:'active',folderPath:''});store.put('projects',{id:'q',name:'Other work',status:'active',folderPath:''});store.put('notes',{id:'n',projectId:'p',scope:'project',audience:'shared',title:'Reference',body:'SHARED_SOURCE_MARKER',version:1});t.after(()=>store.close());return {store,engine:new StudioEngine(store)};}
function turn(f,flow,roomId,text,signal=new AbortController().signal){return f.engine.execute('p','aki','team-review',text,taskId=>flow.run('p',roomId,text,taskId,signal));}
test('group mentions select actual speakers with persistent followups and no forced Aki coordinator',async t=>{
 const f=fixture(t),calls=[],notifications=[];const flow=new GroupChat(f.store,f.engine,async(p,a,prompt,options)=>{calls.push({a,prompt,options});return {status:'completed',text:a+' actual reply',model:'fixture'};},(...v)=>notifications.push(v));
 const first=await turn(f,flow,null,'@reina @nagi @reina how does this feel?');assert.equal(first.status,'completed');assert.deepEqual(calls.map(c=>c.a),['reina','nagi']);assert.match(calls[1].prompt,/reina actual reply/);assert.equal(calls[0].options.maxCallsPerTask,4);assert.equal(calls[0].options.textOnly,true);
 const second=await turn(f,flow,first.roomId,'What about that second point?');assert.equal(second.roomId,first.roomId);assert.equal(calls[2].a,'nagi');assert.match(calls[2].prompt,/how does this feel/);assert.equal(f.store.loadAll().teamRooms.length,1);assert.equal(f.store.loadAll().teamRooms[0].typingAgentId,undefined);assert.ok(notifications.some(v=>v[0]==='activity'));assert.equal(f.store.loadAll().tasks.length,2);assert.ok(f.store.loadAll().tasks.every(t=>t.verification==='unverified'&&!t.artifacts&&!t.approvals));
});
test('everyone is bounded to four real replies and owner updates reach the next participant',async t=>{
 const f=fixture(t),calls=[];const flow=new GroupChat(f.store,f.engine,async(p,a,prompt)=>{calls.push({a,prompt});if(calls.length===1){const room=f.store.loadAll().teamRooms[0];f.store.put('teamMessages',{id:'owner-update',projectId:'p',roomId:room.id,taskId:room.taskId,agentId:'owner',kind:'reply',text:'LATEST_OWNER_UPDATE',createdAt:Date.now()});}return {status:'completed',text:a+' reply'};});
 const result=await turn(f,flow,null,'@everyone thoughts?');assert.equal(result.status,'completed');assert.deepEqual(calls.map(c=>c.a),['aki','hana','reina','nagi']);assert.match(calls[1].prompt,/LATEST_OWNER_UPDATE/);assert.equal(f.store.loadAll().teamRooms[0].turnsUsed,4);
});
test('cancelled and failed turns preserve prior real messages and can be resumed',async t=>{
 const f=fixture(t),controller=new AbortController();let count=0;const flow=new GroupChat(f.store,f.engine,async()=>{count++;if(count===2)controller.abort();return {status:'completed',text:'actual '+count};});
 const stopped=await turn(f,flow,null,'@everyone hi',controller.signal);assert.equal(stopped.status,'stopped');assert.equal(f.store.loadAll().teamMessages.filter(m=>m.agentId!=='owner').length,1);assert.equal(f.store.loadAll().teamRooms[0].typingAgentId,undefined);
 const failedFlow=new GroupChat(f.store,f.engine,async()=>{throw Error('Fixture failure');});const failed=await turn(f,failedFlow,stopped.roomId,'@hana continue');assert.equal(failed.status,'failed');assert.match(failed.text,/Fixture failure/);
 const resumed=await turn(f,flow,stopped.roomId,'@reina continue');assert.equal(resumed.status,'completed');assert.equal(resumed.roomId,stopped.roomId);
});
test('malformed requests, cross-project rooms and non-group rooms are rejected before inference',async t=>{
 const f=fixture(t);for(const text of ['',null,{},'x'.repeat(6001)])assert.throws(()=>validateTurn(f.store,'p',null,text));
 const room={id:'foreign',projectId:'q',kind:'group-chat',status:'completed'};f.store.put('teamRooms',room);assert.throws(()=>validateTurn(f.store,'p',room.id,'hello'),/unavailable/);f.store.put('teamRooms',{...room,id:'work',projectId:'p',kind:'studio-work'});assert.throws(()=>validateTurn(f.store,'p','work','hello'),/unavailable/);assert.throws(()=>validateTurn(f.store,'p',{},'hello'));assert.throws(()=>validateTurn(f.store,'missing',null,'hello'),/active/);
 assert.deepEqual(recipients('Can we fix a backend bug?'),['aki']);assert.deepEqual(recipients('Can we change the palette?'),['reina']);assert.deepEqual(recipients('Our notebook needs writing'),['hana']);assert.deepEqual(recipients('This interaction feels boring'),['nagi']);
});
test('withdrawn, missing and foreign task sources hide derived transcript; midreply withdrawal is not persisted',async t=>{
 const f=fixture(t),calls=[];const flow=new GroupChat(f.store,f.engine,async(p,a,prompt)=>{calls.push(prompt);return {status:'completed',text:'DERIVED_PRIVATE_MARKER'};});const first=await turn(f,flow,null,'@hana initial');
 f.store.put('notes',{...f.store.loadAll().notes[0],audience:'private',version:2});const room=f.store.loadAll().teamRooms[0];assert.equal(transcript(f.store.loadAll(),room).length,0);
 await turn(f,flow,first.roomId,'@reina fresh');assert.doesNotMatch(calls[1],/DERIVED_PRIVATE_MARKER/);assert.equal(f.store.agentContext('p','reina').tasks[0].resultUnavailable,true);
 f.store.put('notes',{...f.store.loadAll().notes[0],audience:'shared',version:3});const withdraw=new GroupChat(f.store,f.engine,async()=>{f.store.put('notes',{...f.store.loadAll().notes[0],projectId:'q',version:4});return {status:'completed',text:'MUST_NOT_SAVE'};});const failed=await turn(f,withdraw,first.roomId,'@hana inspect');assert.equal(failed.status,'failed');assert.ok(!f.store.loadAll().teamMessages.some(m=>m.text==='MUST_NOT_SAVE'));
 const task=f.store.loadAll().tasks.find(t=>t.id===first.taskId);f.store.put('tasks',{...task,sourceNoteIds:['missing-source']});assert.ok(!transcript(f.store.loadAll(),room).some(m=>m.text==='@hana initial'));assert.equal(f.store.agentContext('p','reina').tasks[0].resultUnavailable,true);
});
test('source tracking fails closed at the persisted privacy limit rather than dropping provenance',async t=>{
 const f=fixture(t);for(let i=0;i<256;i++)f.store.put('notes',{id:'extra-'+i,projectId:'p',scope:'project',audience:'shared',title:'Reference',body:'Source',version:1});
 let calls=0;const flow=new GroupChat(f.store,f.engine,async()=>{calls++;return {status:'completed',text:'must not infer'};});const result=await turn(f,flow,null,'@hana hello');assert.equal(result.status,'failed');assert.equal(calls,0);assert.match(result.text,/too many shared source notes/);
});
test('an addressed update during inference queues its actual recipient within the same finite turn',async t=>{
 const f=fixture(t),calls=[];let update;
 const flow=new GroupChat(f.store,f.engine,async(p,a,prompt)=>{calls.push({a,prompt});if(calls.length===1){const room=f.store.loadAll().teamRooms[0];update=appendOwner(f.store,'p',room.id,'@reina LATE_ADDRESSED_UPDATE');}return {status:'completed',text:a+' actual reply'};});
 const result=await turn(f,flow,null,'@nagi initial');assert.equal(result.status,'completed');assert.deepEqual(calls.map(c=>c.a),['nagi','reina']);assert.doesNotMatch(calls[0].prompt,/LATE_ADDRESSED_UPDATE/);assert.match(calls[1].prompt,/LATE_ADDRESSED_UPDATE/);assert.deepEqual(f.store.loadAll().teamMessages.find(m=>m.id===update.id).repliedBy,['reina']);assert.deepEqual(f.store.loadAll().teamRooms[0].pendingOwnerMessageIds,[]);
});
test('unaddressed late updates remain pending, and a later owner turn acknowledges them without duplicating the saved update',async t=>{
 const f=fixture(t);let update,calls=0;const flow=new GroupChat(f.store,f.engine,async()=>{if(++calls===1)update=appendOwner(f.store,'p',f.store.loadAll().teamRooms[0].id,'LATE_UNADDRESSED_UPDATE');return {status:'completed',text:'An actual response'};});
 const first=await turn(f,flow,null,'@aki initial');assert.equal(calls,1);assert.deepEqual(f.store.loadAll().teamRooms[0].pendingOwnerMessageIds,[update.id]);assert.deepEqual(f.store.loadAll().teamMessages.find(m=>m.id===update.id).repliedBy,[]);
 await turn(f,flow,first.roomId,'@hana respond to my update');assert.equal(calls,2);assert.deepEqual(f.store.loadAll().teamRooms[0].pendingOwnerMessageIds,[]);assert.equal(f.store.loadAll().teamMessages.filter(m=>m.text==='LATE_UNADDRESSED_UPDATE').length,1);
});
test('late repeated mentions cannot escape the four-call cap and unread messages survive completion',async t=>{
 const f=fixture(t);let calls=0;const flow=new GroupChat(f.store,f.engine,async()=>{calls++;appendOwner(f.store,'p',f.store.loadAll().teamRooms[0].id,'@aki follow-up '+calls);return {status:'completed',text:'Reply '+calls};});
 const result=await turn(f,flow,null,'@aki begin');assert.equal(result.status,'completed');assert.equal(calls,4);const room=f.store.loadAll().teamRooms[0],pending=room.pendingOwnerMessageIds;assert.equal(pending.length,1);assert.equal(f.store.loadAll().teamMessages.find(m=>m.id===pending[0]).text,'@aki follow-up 4');assert.equal(room.typingAgentId,undefined);
});
test('provider failure and interrupted output never claim an owner message was answered or retry inference',async t=>{
 const f=fixture(t);let calls=0;const failing=new GroupChat(f.store,f.engine,async()=>{calls++;throw Error('Provider unavailable');});const first=await turn(f,failing,null,'@reina hello');assert.equal(first.status,'failed');assert.equal(calls,1);let room=f.store.loadAll().teamRooms[0];assert.equal(room.pendingOwnerMessageIds.length,1);assert.equal(f.store.loadAll().teamMessages.length,1);
 const interrupted=new GroupChat(f.store,f.engine,async()=>{calls++;return {status:'interrupted',text:'PARTIAL_NOT_SAVED'};});const second=await turn(f,interrupted,room.id,'@reina try again');assert.equal(second.status,'stopped');assert.equal(calls,2);assert.equal(f.store.loadAll().teamMessages.length,2);assert.ok(!f.store.loadAll().teamMessages.some(m=>m.text==='PARTIAL_NOT_SAVED'));assert.equal(f.store.loadAll().teamRooms[0].pendingOwnerMessageIds.length,2);
});
test('long history is bounded from the oldest end and keeps the complete latest owner request',async t=>{
 const f=fixture(t),prompts=[];const flow=new GroupChat(f.store,f.engine,async(p,a,prompt)=>{prompts.push(prompt);return {status:'completed',text:'Actual reply'};});const first=await turn(f,flow,null,'@aki begin');
 for(let i=0;i<24;i++)f.store.put('teamMessages',{id:'older-'+i,projectId:'p',roomId:first.roomId,agentId:'owner',text:'old context '.repeat(400),createdAt:Date.now()-1000+i});
 const text='@aki '+ 'x'.repeat(5900)+' COMPLETE_LATEST_REQUEST_TAIL';await turn(f,flow,first.roomId,text);assert.ok(prompts[1].length<40000);assert.match(prompts[1],/COMPLETE_LATEST_REQUEST_TAIL/);assert.ok(prompts[1].includes(text));
});
test('a source withdrawn between participant replies stops the remaining queue',async t=>{
 const f=fixture(t);let calls=0,withdrawn=false;const flow=new GroupChat(f.store,f.engine,async()=>{calls++;return {status:'completed',text:'Actual reply'};},()=>{if(!withdrawn&&f.store.loadAll().teamMessages.some(m=>m.agentId==='aki')){withdrawn=true;f.store.put('notes',{...f.store.loadAll().notes[0],audience:'private',version:2});}});
 const result=await turn(f,flow,null,'@everyone hello');assert.equal(result.status,'failed');assert.equal(calls,1);assert.match(result.text,/no longer shared/);assert.equal(f.store.loadAll().teamRooms[0].typingAgentId,undefined);
});
