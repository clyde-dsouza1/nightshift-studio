const nav=require('./navigation.cjs'),{_electron}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Store}=require('../desktop/store.cjs');
(async()=>{
 const root=path.resolve(__dirname,'..'),dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('head-work-ui-')),store=new Store(dir);
 store.put('projects',{id:'p',name:'Department work fixture',projectType:'general',folderPath:'',status:'active'});store.put('settings',{id:'settings',lastProjectId:'p',selectedAgentId:'aki',seeded:true,uiVersion:3,theme:'sketchbook',reducedMotion:true});store.close();
 const env={...process.env,NIGHTSHIFT_DATA_DIR:dir};delete env.ELECTRON_RUN_AS_NODE;
 const app=await _electron.launch({...(process.env.NIGHTSHIFT_EXECUTABLE?{executablePath:process.env.NIGHTSHIFT_EXECUTABLE,args:[]}:{args:[root]}),env});
 try{
  const page=await app.firstWindow(),errors=[];page.on('pageerror',e=>errors.push(e.message));await nav.ready(page);
  await app.evaluate(({app})=>{const load=process.mainModule.require.bind(process.mainModule),{Runtime}=load(load('path').join(app.getAppPath(),'desktop/runtime.cjs'));globalThis.__headWorkCalls=[];Runtime.prototype.infer=async function(_project,head,_prompt,options){globalThis.__headWorkCalls.push({head,specialistId:options.specialistId,stage:options.outputSchema?.properties.specialistId?'scope':options.specialistId?'worker':options.outputSchema?'review':'communicate'});const role={aki:'aki.architecture',hana:'hana.requirements',nagi:'nagi.friction',reina:'reina.ui'}[head];return {status:'completed',model:'offline-fixture',text:options.outputSchema?.properties.specialistId?JSON.stringify({reply:head+' scopes the task.',specialistId:role,question:'Produce a focused text draft.',acceptance:['One actionable proposal']}):options.specialistId?'Actual '+role+' worker draft. Checks are proposed, not executed.':options.outputSchema?JSON.stringify({reply:head+' reviewed the actual specialist draft.',issues:[]}):head+' communicates the reviewed specialist result.',contextSources:[]};};});
  for(const [id,name]of [['aki','Aki'],['hana','Hana'],['nagi','Nagi'],['reina','Reina']]){
   await nav.talkTo(page,name);const input=page.getByRole('textbox',{name:'Message '+name,exact:true});await input.fill('/task Make a focused '+id+' proposal.');await input.press('Enter');
   await page.getByText(id+' communicates the reviewed specialist result.',{exact:true}).waitFor();
   assert.equal(await input.isVisible(),true,'result returns to owning personal chat');
   let data=await page.evaluate(()=>window.nightshift.load());const room=data.teamRooms.find(r=>r.headId===id),task=data.tasks.find(t=>t.id===room.taskId),reply=data.messages.find(m=>m.agentId===id&&m.role==='agent');
   assert.equal(task.owner,id);assert.equal(room.turnsUsed,4);assert.equal(reply.taskRoomId,room.id);assert.equal(reply.taskId,task.id);assert.equal(data.messages.filter(m=>m.agentId===id).length,2);
   await page.getByRole('button',{name:'View specialist work',exact:true}).click();await page.getByText('Draft complete',{exact:true}).waitFor();
   assert.equal(await page.locator('.team-message.is-specialist').count(),1);assert.match(await page.locator('.team-message.is-specialist .team-message-header').innerText(),new RegExp(name+"'s team"));
   assert.match(await page.locator('.workflow-record summary').innerText(),new RegExp(name+' directs'));
   await page.getByRole('button',{name:'Open deliverable ↗',exact:true}).first().click();await page.getByTestId('artifact-content').waitFor();assert.match(await page.getByTestId('artifact-content').innerText(),/Actual .* worker draft/);await page.keyboard.press('Escape');
  }
  const calls=await app.evaluate(()=>globalThis.__headWorkCalls);assert.equal(calls.length,16);for(let i=0;i<16;i+=4)assert.deepEqual(calls.slice(i,i+4).map(c=>c.stage),['scope','worker','review','communicate']);
  await page.reload();await nav.talkTo(page,'Hana');await page.getByText('hana communicates the reviewed specialist result.',{exact:true}).waitFor();await page.getByRole('button',{name:'View specialist work',exact:true}).click();await page.getByText('Draft complete',{exact:true}).waitFor();assert.match(await page.locator('.workflow-record summary').innerText(),/Hana directs/);
  assert.deepEqual(errors,[]);await page.screenshot({path:path.join(root,'designs/reina-menu-studies/production-specialist-work.png')});
  console.log('HEAD WORK UI PASS: all four personal /task chats preserve owning head, separate worker labels and actual draft artifacts, review/communication, 16 offline fixture calls, exact room links and restart. No live inference.');
 }finally{await app.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
