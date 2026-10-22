const {_electron:electron}=require('playwright');const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;delete env.NIGHTSHIFT_DATA_DIR;
 const baselineFolder=path.join(process.env.APPDATA,'Nightshift Studio','backups');
 const baselineFile=process.env.NIGHTSHIFT_BASELINE||fs.readdirSync(baselineFolder).filter(n=>n.endsWith('.json')).sort().reverse().map(n=>path.join(baselineFolder,n))[0];
 const baseline=baselineFile?JSON.parse(fs.readFileSync(baselineFile,'utf8')).data:undefined;
 const exe=path.join(process.env.LOCALAPPDATA,'Programs','Nightshift Studio','Nightshift Studio.exe');const app=await electron.launch({executablePath:exe,args:[],env});
 try{const page=await app.firstWindow();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.getByRole('button',{name:'Talk to Aki',exact:true}).waitFor();const info=await page.evaluate(()=>window.nightshift.info());assert.equal(info.dataDir,path.join(process.env.APPDATA,'Nightshift Studio'));const version=await app.evaluate(({app})=>app.getVersion());assert.equal(version,require('../package.json').version);
 const current=await page.evaluate(()=>window.nightshift.load()),old=baseline;
 let preserved=0;if(old){for(const store of ['projects','notes','noteVersions','messages','decisions','proposals','tasks'])for(const record of old[store]||[]){assert.deepEqual(current[store].find(r=>r.id===record.id),record);preserved++;}}
 if(process.env.NIGHTSHIFT_PREVIEW_THEME==='1'){await page.getByLabel('Choose theme',{exact:true}).click();await page.getByRole('button',{name:'Midnight Sketchbook',exact:true}).click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'sketchbook');}
 await page.screenshot({animations:'disabled',path:path.resolve(__dirname,'../../nightshift-installed.png')});assert.deepEqual(errors,[]);console.log('INSTALLED CHECK PASS:',JSON.stringify({version,realDataFolder:true,recordsPreservedFromPreviousBuild:preserved,rendererErrors:errors.length}));
 }finally{await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
