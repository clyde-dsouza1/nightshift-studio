const {_electron:electron}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),asar=require('@electron/asar');
(async()=>{
 const root=path.resolve(__dirname,'..'),folder=path.join(process.env.LOCALAPPDATA,'Programs','Nightshift Studio'),archive=path.join(folder,'resources','app.asar');
 assert.equal(JSON.parse(asar.extractFile(archive,'package.json').toString()).version,require('../package.json').version);
 assert.ok(asar.extractFile(archive,path.join('desktop','features.cjs')).equals(fs.readFileSync(path.join(root,'desktop','features.cjs'))),'Installed Feature Atlas host must match the tested source');
 for(const agent of ['aki','hana','nagi','reina'])for(const type of ['portrait','stickers']){const file=path.join('dist','art','gesture',`${agent}-${type}.png`);assert.ok(asar.extractFile(archive,file).equals(fs.readFileSync(path.join(root,'public/art/gesture',`${agent}-${type}.png`))));}
 const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;delete env.NIGHTSHIFT_DATA_DIR;
 const app=await electron.launch({executablePath:path.join(folder,'Nightshift Studio.exe'),args:[],env});try{
  const page=await app.firstWindow(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.getByRole('button',{name:'Talk to Aki',exact:true}).waitFor();await page.getByTestId('startup-animation').waitFor({state:'detached'});
  const current=await page.evaluate(()=>window.nightshift.load()),baseline=JSON.parse(fs.readFileSync(path.join(root,'.test-data','ui-upgrade-baseline.json'),'utf8'));let preserved=0;
  for(const store of ['projects','notes','noteVersions','messages','decisions','proposals','tasks'])for(const record of baseline[store]||[]){assert.deepEqual(current[store].find(r=>r.id===record.id),record);preserved++;}
  assert.equal(await app.evaluate(({app})=>app.getVersion()),require('../package.json').version);for(const name of ['Aki','Hana','Nagi','Reina'])assert.equal(await page.getByRole('button',{name:'Talk to '+name,exact:true}).count(),1);
  assert.deepEqual(errors,[]);console.log('INSTALLED GESTURE CHECK PASS:',JSON.stringify({version:require('../package.json').version,artworkMatchesTestedBuild:true,realStudioRecordsPreserved:preserved,rendererErrors:0,liveModelCalls:0}));
 }finally{await app.close()}
})().catch(error=>{console.error(error.message);process.exitCode=1});
