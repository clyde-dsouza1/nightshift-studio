const {_electron:electron}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {Store}=require('../desktop/store.cjs');
(async()=>{
 const root=path.resolve(__dirname,'..'),dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('gesture-')),store=new Store(dir);
 store.put('projects',{id:'p',name:'Ash garden',folderPath:'',status:'active',createdAt:1,updatedAt:1});
 store.put('settings',{id:'settings',lastProjectId:'p',selectedAgentId:'hana',seeded:true,uiVersion:2,theme:'sketchbook',reducedMotion:false});
 const offer=(id,text)=>({id,projectId:'p',agentId:'hana',role:'agent',text,notebookDraft:{title:'A quiet patch of green',body:'Charcoal trunks, clear paths.',steps:['Keep paths clear','One quiet patch of green'],acceptance:['Path stays readable']},createdAt:2,provenance:'sample'});
 store.put('messages',{id:'user',projectId:'p',agentId:'hana',role:'user',text:'Can the forest feel burnt, but still beautiful?',createdAt:1});
 store.put('messages',offer('offer','Keep the ash quiet. Let a small patch of green give the eye somewhere to go. Shall I keep that in the studio notebook?'));store.close();
 const env={...process.env,NIGHTSHIFT_DATA_DIR:dir};delete env.ELECTRON_RUN_AS_NODE;
 const app=await electron.launch({...(process.env.NIGHTSHIFT_EXECUTABLE?{executablePath:process.env.NIGHTSHIFT_EXECUTABLE,args:[]}:{args:[root]}),env});
 try{
  const page=await app.firstWindow(),errors=[],badLoads=[];page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>badLoads.push(r.url()));
  await page.getByRole('button',{name:'Talk to Hana',exact:true}).waitFor();await page.getByTestId('startup-animation').waitFor({state:'detached'});await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator('.hana-draft').count(),0,'No separate Hana proposal card');assert.equal(await page.locator('.hana-confirmation ol').count(),0,'Steps belong in notebook');
  assert.equal((await page.evaluate(()=>window.nightshift.load())).notes.length,0,'Offer alone does not write');
  await page.getByRole('button',{name:'Write to notebook',exact:true}).click();await page.getByRole('button',{name:'Open notebook',exact:true}).waitFor();
  await page.locator('.agent-reaction').waitFor();assert.equal((await page.evaluate(()=>window.nightshift.load())).notes.length,1);
  await page.screenshot({path:path.resolve(root,'../nightshift-0.11-hana-confirmed.png'),animations:'disabled'});
  await page.getByRole('button',{name:'Open notebook',exact:true}).click();await page.getByRole('textbox',{name:'Note body',exact:true}).fill('Owner edit: keep the ash quiet.');await page.getByRole('textbox',{name:'Note title',exact:true}).focus();
  await page.getByRole('button',{name:'Talk to Hana',exact:true}).click();await page.evaluate(()=>window.dispatchEvent(new Event('nightshift:flush')));
  await page.reload();await page.getByRole('button',{name:'Talk to Hana',exact:true}).waitFor();assert.equal((await page.evaluate(()=>window.nightshift.load())).notes[0].body,'Owner edit: keep the ash quiet.');
  for(const name of ['Aki','Hana','Nagi','Reina']){await page.getByRole('button',{name:'Talk to '+name,exact:true}).click();assert.equal(await page.locator('.gesture-portrait').getAttribute('data-agent'),name.toLowerCase());await page.evaluate(async()=>{const image=document.querySelector('.gesture-portrait image'),src=image.getAttribute('href');await new Promise((resolve,reject)=>{const bitmap=new Image();bitmap.onload=resolve;bitmap.onerror=reject;bitmap.src=src;});});}
  await page.locator('.conversation-tools>summary').click();const trigger=await page.locator('.conversation-tools>summary').boundingBox(),menu=await page.locator('.conversation-tools>.menu-surface').boundingBox();assert.ok(menu.y>=trigger.y+trigger.height,'Tools drop below trigger');await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Talk to Aki',exact:true}).click();const moving=await page.locator('.conversation-pane').evaluate(el=>el.getAnimations().some(a=>a.playState==='running'));assert.equal(moving,true,'Agent switch has an entrance');
  await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Talk to Nagi',exact:true}).click();assert.equal(await page.locator('.conversation-pane').evaluate(el=>el.getAnimations().length),0,'OS reduced motion suppresses page animation');
  await page.getByRole('button',{name:'Focus mode',exact:true}).click();assert.equal(await page.locator('.agent-artwork').isVisible(),false);await page.getByRole('button',{name:'Focus mode',exact:true}).click();
  await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setSize(1040,760));await page.getByRole('textbox',{name:'Message Nagi',exact:true}).waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:path.resolve(root,'../nightshift-0.11-compact.png'),animations:'disabled'});
  assert.deepEqual(errors,[]);assert.deepEqual(badLoads,[]);console.log('GESTURE UI PASS: inline approval, no premature write, real SQLite save and editable recovery, 4 portrait assets, dropdown placement, directional motion, reduced motion, focus and 1040px layout; no inference');
 }finally{await app.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
