const {_electron}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),nav=require('./navigation.cjs');
const {Store}=require('../desktop/store.cjs');
(async()=>{
 const root=path.resolve(__dirname,'..'),dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('undertow-')),store=new Store(dir);
 store.put('projects',{id:'p',name:'Undertow offline fixture',folderPath:'',projectType:'general',status:'active'});
 store.put('settings',{id:'settings',lastProjectId:'p',selectedAgentId:'reina',seeded:true,uiVersion:3,theme:'forest',focusMode:false,reducedMotion:false,hideArtwork:false,rightPanelOpen:false});
 for(const name of ['aki','hana','nagi','reina'])for(let i=0;i<8;i++)store.put('messages',{id:name+i,projectId:'p',agentId:name,role:i%2?'agent':'user',text:i%2?'**A useful direction.** Keep the conversation readable, the drawing present, and the controls out of your way.':'Let the menu carry the expression. I need enough room to actually write.',createdAt:i+1});
 store.close();const env={...process.env,NIGHTSHIFT_DATA_DIR:dir};delete env.ELECTRON_RUN_AS_NODE;
 const app=await _electron.launch({...(process.env.NIGHTSHIFT_EXECUTABLE?{executablePath:process.env.NIGHTSHIFT_EXECUTABLE,args:[]}:{args:[root]}),env});
 try{
  const page=await app.firstWindow(),errors=[];page.on('pageerror',e=>errors.push(e.message));await nav.ready(page);await page.getByTestId('startup-animation').waitFor({state:'detached'});await page.evaluate(()=>document.fonts.ready);
  await app.evaluate(({ipcMain})=>{ipcMain.removeHandler('runtime:usage');ipcMain.handle('runtime:usage',()=>({windows:[{label:'Offline fixture window',remainingPercent:63,resetAt:null,durationMins:300}],observedAt:Date.now()}));});
  assert.equal(await page.locator('.studio-sidebar').count(),0,'no permanent or hidden legacy sidebar');
  assert.ok(await page.locator('.studio-content').evaluate(el=>el.getBoundingClientRect().width/innerWidth>.88),'left + center is one workspace');
  assert.ok(await page.locator('.composer textarea').evaluate(el=>el.clientHeight>=84));
  const art=await page.locator('.agent-artwork').evaluate(el=>({opacity:+getComputedStyle(el).opacity,width:el.getBoundingClientRect().width,stage:document.querySelector('.studio-content').getBoundingClientRect().width}));assert.ok(art.opacity>=.4&&art.width/art.stage>.35,'approved drawing has visible background presence');
  const capture=name=>page.screenshot({path:path.join(root,'designs/reina-menu-studies/'+name+'.png')});
  await capture('production-undertow');
  await page.getByRole('button',{name:'Open studio menu',exact:true}).focus();await page.keyboard.press('ArrowDown');await page.waitForTimeout(600);
  assert.equal(await page.locator('.studio-menu-blade').first().evaluate(el=>el===document.activeElement),true);
  const blades=await page.locator('.studio-menu-blade').evaluateAll(items=>items.map(el=>{const b=el.getBoundingClientRect();return {x:b.left,y:b.top};}));assert.ok(blades.every((b,i)=>!i||b.y>blades[i-1].y+40));assert.ok(blades[2].x>blades[0].x+20);
  await capture('production-undertow-menu');await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'Open studio menu',exact:true}).evaluate(el=>el===document.activeElement),true);
  await nav.open(page);await page.getByRole('menuitem',{name:'Studio notebook',exact:true}).click();assert.equal(await page.locator('.studio-content').evaluate(el=>el.classList.contains('view-notebook')),true);await page.waitForTimeout(650);
  await nav.go(page,'Project library');await page.waitForTimeout(650);await nav.go(page,'Studio Room');await page.waitForTimeout(650);
  for(const destination of ['Needs you','Project bible','Memory','Feature Atlas','Settings & status']){await nav.go(page,destination);await page.waitForTimeout(650);assert.equal(await page.locator('#studio-menu').evaluate(el=>el.matches(':popover-open')),false);}
  await nav.open(page);await page.getByRole('menuitem',{name:'Talk to someone',exact:true}).click();await page.keyboard.press('End');await page.keyboard.press('Enter');await page.getByRole('dialog').getByText('Your studio crew',{exact:true}).waitFor();await page.keyboard.press('Escape');
  for(const name of ['Aki','Hana','Nagi','Reina']){await nav.talkTo(page,name);assert.equal(await page.locator('.agent-artwork').getAttribute('data-agent'),name.toLowerCase());}
  await nav.theme(page,'Night Lavender');assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'lavender');
  await nav.control(page,'Focus mode');assert.equal(await page.locator('.agent-artwork').isVisible(),false);await nav.control(page,'Focus mode');
  await nav.control(page,'Less motion');assert.equal(await page.evaluate(()=>document.documentElement.dataset.motion),'reduced');await nav.control(page,'Less motion');
  await nav.appearance(page);await page.getByRole('menuitemcheckbox',{name:/^Character drawings/}).click();await page.keyboard.press('Escape');await page.keyboard.press('Escape');assert.equal(await page.locator('.agent-artwork').count(),0);await nav.appearance(page);await page.getByRole('menuitemcheckbox',{name:/^Character drawings/}).click();await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  await nav.control(page,'Show side panel');await page.getByRole('complementary',{name:'Project context'}).waitFor();await nav.control(page,'Hide side panel');
  await nav.tools(page);await page.getByRole('menuitem',{name:'Usage and limits',exact:true}).click();await page.getByRole('region',{name:'Account usage details',exact:true}).waitFor();await page.getByRole('button',{name:'Refresh usage',exact:true}).click();await page.getByText('63% remaining',{exact:true}).waitFor();await page.keyboard.press('Escape');
  assert.equal(await page.getByLabel('Usage and limits',{exact:true}).innerText(),'63% left');
  await nav.open(page);await page.locator('.undertow-location').click();assert.equal(await page.locator('#studio-menu').evaluate(el=>el.matches(':popover-open')),false,'light dismissal');
  for(const [width,height]of [[1480,980],[1040,760],[760,900],[430,900],[320,820]]){
   await app.evaluate(({BrowserWindow},size)=>{const win=BrowserWindow.getAllWindows()[0];win.setMinimumSize(0,0);win.setContentSize(...size);},[width,height]);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>innerWidth),width,'actual renderer width '+width);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'no horizontal overflow '+width);
   await nav.open(page);await page.waitForTimeout(600);for(const blade of await page.locator('.studio-menu-blade').all())assert.equal(await blade.evaluate(el=>{const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight;}),true,'fan fits '+width);await page.keyboard.press('Escape');
   await nav.tools(page);assert.equal(await page.getByRole('menuitem',{name:'Settings & status',exact:true}).isVisible(),true);await page.keyboard.press('Escape');await page.keyboard.press('Escape');
   assert.equal(await page.locator('.studio-shell').evaluate(el=>el.scrollLeft),0,'outer shell does not scroll on focus '+width);if(width===430)await capture('production-undertow-mobile');
  }
  await page.emulateMedia({reducedMotion:'reduce'});await nav.open(page);assert.equal(await page.locator('#studio-menu').evaluate(el=>el.getAnimations({subtree:true}).length),0);await page.keyboard.press('Escape');await nav.go(page,'Studio notebook');assert.equal(await page.locator('.page-arrow-wipe').count(),0);
  const saved=await page.evaluate(()=>window.nightshift.load());assert.equal(saved.settings[0].theme,'lavender');assert.equal(saved.messages.length,32);assert.deepEqual(errors,[]);
  console.log('UNDERTOW NAVIGATION PASS: no sidebar, full workspace, approved visible art, dropping fan geometry, native keyboard/Escape/light-dismiss, four destinations + all tools/crew/themes/focus/motion/art/panel/real usage details, 1480/1040/760/430/320, reduced motion and unchanged conversation records. Isolated offline fixture only.');
 }finally{await app.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
