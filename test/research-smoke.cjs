const {_electron:electron}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Store}=require('../desktop/store.cjs'),{ResearchService}=require('../desktop/research.cjs');
(async()=>{
 const root=path.resolve(__dirname,'..'),dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('research-ui-')),store=new Store(dir);
 store.put('projects',{id:'p',name:'Research fixture',folderPath:'',status:'active',createdAt:1,updatedAt:1});store.put('settings',{id:'settings',lastProjectId:'p',selectedAgentId:'nagi',provider:'openai',seeded:true,uiVersion:2,theme:'sketchbook',reducedMotion:true});
 const service=new ResearchService(store,async()=>({status:'completed',text:JSON.stringify({summary:'Synthetic research UI fixture. No live model or website was used.',findings:[{text:'A fixture interpretation.',sourceIds:['source_0']}],suggestions:['Try one small experiment.'],limitations:['This is simulated research, not factual evidence.']})}),()=>{},async url=>({url,title:'Synthetic source fixture',status:'retrieved',retrievedAt:1,excerpt:'Fixture only',contentHash:'fixture'}));
 const result=await service.run('p','nagi','How can dash trails stay readable?',['https://example.com/docs'],undefined,false);
 store.put('messages',{id:'research_message',projectId:'p',agentId:'nagi',role:'agent',text:'Synthetic saved research',researchNoteId:result.noteId,createdAt:2,provenance:'sample'});
 store.put('notes',{id:'newer_note',projectId:'p',title:'Newer unrelated note',body:'Must not open instead of the linked research.',scope:'project',audience:'private',lifecycle:'draft',checklist:[],links:[],pinned:false,archived:false,version:1,createdAt:Date.now()+1000,updatedAt:Date.now()+1000});store.close();
 const env={...process.env,NIGHTSHIFT_DATA_DIR:dir};delete env.ELECTRON_RUN_AS_NODE;
 const app=await electron.launch({...(process.env.NIGHTSHIFT_EXECUTABLE?{executablePath:process.env.NIGHTSHIFT_EXECUTABLE,args:[]}:{args:[root]}),env});
 try{const page=await app.firstWindow();page.setDefaultTimeout(12000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.getByRole('button',{name:'Talk to Nagi',exact:true}).click();await page.getByText('Sources, findings & limits (1)',{exact:true}).click();await page.getByText(/30\+ days old/).waitFor();await page.getByText('Creative suggestions',{exact:true}).waitFor();assert.equal(await page.getByRole('link',{name:'Synthetic source fixture',exact:true}).getAttribute('href'),'https://example.com/docs');
  await page.screenshot({path:path.resolve(root,'../nightshift-research.png'),animations:'disabled'});
  await page.getByRole('button',{name:'Open in notebook',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'Note title',exact:true}).inputValue(),'Research: How can dash trails stay readable?');
  await page.getByRole('textbox',{name:'Note body',exact:true}).fill('Owner edited this research note.');await page.getByRole('radio',{name:'Private',exact:true}).click();
  await page.getByRole('button',{name:'Talk to Nagi',exact:true}).click();await page.getByText('Private research · completed',{exact:true}).waitFor();
  const saved=await page.evaluate(()=>window.nightshift.load()),note=saved.notes.find(n=>n.id===result.noteId);assert.equal(note.body,'Owner edited this research note.');assert.equal(note.audience,'private');
  await assert.rejects(page.evaluate(note=>window.nightshift.put('notes',{...note,research:{...note.research,summary:'forged'}}),note),/managed by the research engine/);
  await page.locator('.conversation-tools>summary').click();await page.getByRole('button',{name:'Research',exact:true}).click();await page.getByRole('textbox',{name:'Research question',exact:true}).fill('UI draft only');assert.equal(await page.getByRole('button',{name:'Research & save',exact:true}).isDisabled(),true);await page.getByText('Add source URLs',{exact:true}).click();await page.getByRole('textbox',{name:'Research source URLs',exact:true}).fill('https://example.com/docs');assert.equal(await page.getByRole('button',{name:'Research & save',exact:true}).isEnabled(),true);await page.keyboard.press('Escape');
  const failed=await page.evaluate(()=>window.nightshift.research('p','aki','No URL supplied for an API connection',[]));assert.equal(failed.status,'failed');assert.match(failed.text,/no search discovery/);assert.deepEqual(errors,[]);
  console.log('RESEARCH UI SMOKE PASS: source trail/staleness, exact note navigation, editable/private notes, protected metadata, API disclosure and honest IPC failure; no live model calls');
 }finally{await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
