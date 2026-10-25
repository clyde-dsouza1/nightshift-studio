const nav=require('./navigation.cjs');
const {_electron:electron}=require('playwright');const path=require('node:path'),fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{
 const root=path.resolve(__dirname,'..'),scratch=path.join(root,'.test-data');fs.mkdirSync(scratch,{recursive:true});
 const data=fs.mkdtempSync(path.join(scratch,'desktop-')),folder=fs.mkdtempSync(path.join(scratch,'game-'));
 fs.writeFileSync(path.join(folder,'README.md'),'Nightshift local bridge marker: NIGHTSHIFT-LOCAL-OK');fs.writeFileSync(path.join(folder,'dash.gdshader'),'shader_type spatial;\n');
 const env={...process.env,NIGHTSHIFT_DATA_DIR:data};delete env.ELECTRON_RUN_AS_NODE;
 const launch=()=>electron.launch({args:process.env.NIGHTSHIFT_EXECUTABLE?[]:[root],...(process.env.NIGHTSHIFT_EXECUTABLE?{executablePath:process.env.NIGHTSHIFT_EXECUTABLE}:{}),env,timeout:60000});let app=await launch();
 try{
 const page=await app.firstWindow();page.setDefaultTimeout(12000);const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR:',e.stack);});
 await nav.ready(page);const info=await page.evaluate(()=>window.nightshift.info());assert.equal(info.dataDir,data);assert.equal(await page.getByRole('complementary',{name:'Project context'}).count(),0);
 await app.evaluate(({dialog},folder)=>{dialog.showOpenDialog=async()=>({canceled:false,filePaths:[folder]});},folder);
 await page.getByLabel('Project actions',{exact:true}).click();await page.getByRole('button',{name:'New project',exact:true}).click();await page.getByRole('dialog').getByRole('textbox',{name:'Name',exact:true}).fill('Desktop smoke project');await page.getByRole('button',{name:'Browse folders…',exact:true}).click();await page.getByRole('button',{name:'Create',exact:true}).click();
 await nav.appearance(page);await page.getByRole('menuitemradio',{name:'Midnight Sketchbook',exact:true}).click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'sketchbook');
 await page.getByRole('button',{name:'Open studio menu',exact:true}).focus();await page.keyboard.press('ArrowDown');await page.getByRole('menuitem',{name:'Personal chat',exact:true}).waitFor();assert.equal(await page.getByRole('menuitem',{name:'Personal chat',exact:true}).evaluate(el=>el===document.activeElement),true);await page.keyboard.press('Escape');
 assert.equal(await page.locator('.studio-sidebar').count(),0);
 await nav.control(page,'Focus mode');assert.equal(await page.evaluate(()=>document.documentElement.dataset.focus),'on');assert.equal(await page.locator('.agent-artwork').isVisible(),false);
 await nav.control(page,'Focus mode');
 await page.emulateMedia({reducedMotion:'reduce'});await nav.open(page);assert.equal(await page.locator('#studio-menu').evaluate(el=>el.getAnimations({subtree:true}).length),0);await page.keyboard.press('Escape');await page.emulateMedia({reducedMotion:'no-preference'});
 await page.screenshot({animations:'disabled',path:path.resolve(root,'../nightshift-sketchbook.png')});
 await nav.appearance(page);await page.getByRole('menuitemradio',{name:'Forest Afterhours',exact:true}).click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'forest');
 await nav.control(page,'Show side panel');await page.getByRole('button',{name:'Float panel',exact:true}).click();await page.getByRole('button',{name:'Move Project context',exact:true}).press('ArrowLeft');await page.getByRole('button',{name:'Dock panel',exact:true}).click();await page.getByRole('button',{name:'Close context',exact:true}).click();
 await nav.go(page,'Studio notebook');await page.getByRole('button',{name:'New note',exact:true}).click();await page.getByRole('textbox',{name:'Note title',exact:true}).fill('A dash that leaves a mark');await page.getByRole('textbox',{name:'Note body',exact:true}).fill('Try one readable dash trail. Done when movement stays immediate and one enemy can respond to the trail.');await page.getByRole('radio',{name:'Shared',exact:true}).click();await nav.control(page,'Show side panel');await page.getByText('Quick offline check',{exact:true}).click();await page.getByRole('button',{name:'Preview review (local rules)',exact:true}).click();await page.getByRole('button',{name:'Prepare brief',exact:true}).click();await page.getByRole('button',{name:'Send proposal to Aki',exact:true}).click();await page.getByRole('button',{name:'Back to notebook',exact:true}).click();
 let saved=await page.evaluate(()=>window.nightshift.load());assert.equal(saved.proposals.filter(p=>p.status==='sent').length,1);const note=saved.notes.find(n=>n.title==='A dash that leaves a mark');assert.equal(note.audience,'shared');await page.getByRole('textbox',{name:'Note body',exact:true}).fill('A revised idea with a different acceptance check.');await page.getByRole('textbox',{name:'Note title',exact:true}).click();await page.getByText(/Outdated — note is now/).waitFor();
 await app.evaluate(({dialog},file)=>{dialog.showOpenDialog=async()=>({canceled:false,filePaths:[file]});},path.join(folder,'dash.gdshader'));
 await nav.go(page,'Project library');await page.getByRole('button',{name:'Add project asset',exact:true}).click();await page.getByRole('heading',{name:'dash.gdshader',exact:true}).waitFor();assert.equal(await page.getByText(/Aki — lavender/).count(),0);
 await nav.go(page,'Settings & status');
 await page.getByRole('heading',{name:'App updates · v'+require('../package.json').version,exact:true}).waitFor();
 await page.getByRole('switch',{name:'Automatic app updates',exact:true}).click();assert.equal((await page.evaluate(()=>window.nightshift.updateStatus())).enabled,false);
 await page.getByRole('switch',{name:'Automatic app updates',exact:true}).click();
 await page.getByRole('heading',{name:'Studio voices',exact:true}).waitFor();
 await page.getByText('Meet the department heads',{exact:true}).click();
 await page.getByText('Nagi · Experience Director',{exact:true}).waitFor();
 assert.equal(await page.getByRole('slider',{name:/expression intensity/}).count(),0);
 assert.equal(await page.getByRole('button',{name:'Unfiltered',exact:true}).count(),0);
 await page.screenshot({animations:'disabled',path:path.resolve(root,'../nightshift-language-settings.png')});
 await page.getByRole('tab',{name:'Models',exact:true}).click();await page.getByLabel('AI provider',{exact:true}).selectOption('anthropic');await page.getByLabel('Provider API key',{exact:true}).waitFor();await page.getByLabel('AI provider',{exact:true}).selectOption('codex');
 const runtime=await page.evaluate(()=>window.nightshift.runtimeStatus());console.log('RUNTIME:',JSON.stringify(runtime));saved=await page.evaluate(()=>window.nightshift.load());const project=saved.projects.find(p=>p.name==='Desktop smoke project');const backup=await page.evaluate(()=>window.nightshift.backup());assert.ok(fs.existsSync(backup));
 if(process.env.NIGHTSHIFT_LIVE==='1'&&!process.env.NIGHTSHIFT_SKIP_LIVE){
  const live=await page.evaluate(projectId=>window.nightshift.run(projectId,'aki','discuss','Read README.md in this project and reply with its marker. Do not edit files or access unrelated folders.'),project.id);assert.equal(live.status,'completed');assert.ok(live.text.includes('NIGHTSHIFT-LOCAL-OK'));console.log('LIVE READ PASS');
  await app.evaluate(({dialog})=>{dialog.showMessageBox=async()=>({response:1});});const implemented=await page.evaluate(projectId=>window.nightshift.run(projectId,'aki','implement','Create only NIGHTSHIFT_CHECK.txt in this project containing exactly DESKTOP-WRITE-OK. Do not edit README.md, access other folders, or run network commands. Report the file created.'),project.id);assert.equal(implemented.status,'completed');assert.equal(fs.readFileSync(path.join(folder,'NIGHTSHIFT_CHECK.txt'),'utf8').trim(),'DESKTOP-WRITE-OK');console.log('LIVE IMPLEMENT PASS');
 }
 await nav.talkTo(page,'Aki');await nav.control(page,'Hide side panel');await page.screenshot({animations:'disabled',path:path.resolve(root,'../nightshift-desktop.png')});assert.deepEqual(errors,[]);await app.close();app=await launch();const reopened=await app.firstWindow();await nav.ready(reopened);const recovered=await reopened.evaluate(()=>window.nightshift.load());assert.equal(recovered.notes.find(n=>n.id===note.id).body,'A revised idea with a different acceptance check.');assert.equal(recovered.proposals.filter(p=>p.status==='sent').length,1);assert.equal(recovered.settings[0].lastProjectId,project.id);assert.equal(recovered.settings[0].theme,'forest');assert.equal(recovered.assets.filter(a=>a.projectId===project.id).length,1);console.log('DESKTOP SMOKE PASS:',JSON.stringify({sqlite:true,projectFolder:true,themes:true,inspector:true,notebook:true,gameLibrary:true,connections:true,restart:true,rendererErrors:errors.length,live:process.env.NIGHTSHIFT_LIVE==='1'}));
 await nav.talkTo(reopened,'Aki');await reopened.getByLabel('Choose agent',{exact:true}).click();await reopened.getByRole('button',{name:/Nagi Experience Director/}).click();await reopened.getByRole('textbox',{name:'Message Nagi',exact:true}).waitFor();
 }finally{await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
