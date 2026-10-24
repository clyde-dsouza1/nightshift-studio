const {_electron}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const root=path.resolve(__dirname,'..'),dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('interaction-')),{Store}=require('../desktop/store.cjs'),store=new Store(dir);
 store.put('projects',{id:'p',name:'Interaction fixture',projectType:'general',folderPath:'',status:'active'});
 store.put('settings',{id:'settings',lastProjectId:'p',seeded:true,uiVersion:2,selectedAgentId:'aki',reducedMotion:false,focusMode:false});store.close();
 const env={...process.env,NIGHTSHIFT_DATA_DIR:dir};delete env.ELECTRON_RUN_AS_NODE;
 const app=await _electron.launch({...(process.env.NIGHTSHIFT_EXECUTABLE?{executablePath:process.env.NIGHTSHIFT_EXECUTABLE,args:[]}:{args:[root]}),env});
 try{
  const page=await app.firstWindow(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.getByRole('button',{name:'Talk to Aki',exact:true}).waitFor();
  await app.evaluate(({app})=>{const load=process.mainModule.require.bind(process.mainModule),{Runtime}=load(load('path').join(app.getAppPath(),'desktop/runtime.cjs'));Runtime.prototype.infer=async()=>({status:'completed',model:'offline-fixture',text:'OFFLINE_ENTER_REPLY'});});
  const composer=page.getByRole('textbox',{name:'Message Aki',exact:true});await composer.fill('First line');await composer.press('Shift+Enter');await composer.press('End');await composer.type('Second line');assert.equal(await composer.inputValue(),'First line\nSecond line');
  await composer.dispatchEvent('keydown',{key:'Enter',code:'Enter',isComposing:true,keyCode:229,bubbles:true});assert.equal(await composer.inputValue(),'First line\nSecond line');
  assert.equal((await page.evaluate(()=>window.nightshift.load())).messages.length,0);
  await composer.press('Enter');await page.getByText('OFFLINE_ENTER_REPLY',{exact:true}).waitFor();assert.equal(await composer.inputValue(),'');
  let state=await page.evaluate(()=>window.nightshift.load());assert.equal(state.messages.filter(m=>m.role==='user').length,1);
  const hana=page.getByRole('button',{name:'Talk to Hana',exact:true}),box=await hana.boundingBox();await hana.click();
  const origin=await page.locator('.page-arrow-wipe').evaluate(el=>({x:+el.dataset.originX,y:+el.dataset.originY}));assert.ok(Math.abs(origin.x-(box.x+box.width/2))<2);assert.ok(Math.abs(origin.y-(box.y+box.height/2))<2);
  const geometry=await page.locator('.page-arrow-wipe').evaluate(el=>{const a=el.getAnimations()[0];a.pause();a.currentTime=0;const r=el.getBoundingClientRect(),stage=el.parentElement.getBoundingClientRect();return{x:el.dataset.direction==='right'?r.right:r.left,y:r.y+r.height/2,stageX:stage.left,stageY:stage.top,localX:+el.dataset.localOriginX,localY:+el.dataset.localOriginY,position:getComputedStyle(el).position,color:getComputedStyle(el).backgroundColor};});
  assert.equal(geometry.position,'absolute');assert.notEqual(geometry.color,'rgba(0, 0, 0, 0)');
  assert.ok(Math.abs(geometry.x-(geometry.stageX+geometry.localX))<2,'Arrow tip begins at clicked origin mapped to stage');assert.ok(Math.abs(geometry.y-(geometry.stageY+geometry.localY))<2);
  await page.locator('.page-arrow-wipe').evaluate(el=>{el.getAnimations()[0].currentTime=300;const r=el.getBoundingClientRect(),b=el.parentElement.getBoundingClientRect();if(r.left>b.left||r.top>b.top||r.right<b.right||r.bottom<b.bottom)throw Error('Arrow fails workspace coverage');});
  assert.equal(await page.locator('.page-sweep-stage').evaluate(el=>getComputedStyle(el).overflowX),'clip');
  await page.locator('.page-arrow-wipe').evaluate(el=>el.getAnimations()[0].play());
  await page.waitForTimeout(750);assert.equal(await page.locator('.page-arrow-wipe').count(),0);
  await page.getByRole('button',{name:'Project library',exact:true}).click();await page.getByRole('button',{name:'Studio notebook',exact:true}).click();assert.ok(await page.locator('.page-arrow-wipe').count()<=1);
  await page.getByRole('button',{name:'Focus mode',exact:true}).click();await page.waitForTimeout(100);assert.equal(await page.locator('.page-arrow-wipe').count(),0);
  await page.getByRole('button',{name:'Focus mode',exact:true}).click();await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Project library',exact:true}).click();assert.equal(await page.locator('.page-arrow-wipe').count(),0);
  assert.deepEqual(errors,[]);console.log('INTERACTION PASS: Enter sends exactly once; Shift+Enter and IME preserve drafts; dynamic clicked-tab arrow origin, workspace-only clipping, interruption cleanup, focus and reduced motion. Offline fixture only.');
 }finally{await app.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
