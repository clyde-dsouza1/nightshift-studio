// Explicit opt-in only. Two small inference turns, isolated studio/game data.
if(process.env.NIGHTSHIFT_LIVE_CODEX!=='yes'){console.log('Live Codex check skipped; set NIGHTSHIFT_LIVE_CODEX=yes to opt in to two inference turns.');process.exit(0);}
const {_electron}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const root=path.resolve(__dirname,'..'),data=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('codex-live-')),game=path.join(data,'game');fs.mkdirSync(game);fs.writeFileSync(path.join(game,'README.md'),'Fixture marker: NIGHTSHIFT-REPAIRED-OK\n');
 const {Store}=require('../desktop/store.cjs'),store=new Store(path.join(data,'studio'));store.put('projects',{id:'p',name:'Connection fixture',folderPath:game,status:'active'});store.authorizeRoot(game);store.put('settings',{id:'settings',lastProjectId:'p',selectedAgentId:'hana',provider:'codex',seeded:true,uiVersion:2});store.close();
 const env={...process.env,NIGHTSHIFT_DATA_DIR:path.join(data,'studio')};delete env.ELECTRON_RUN_AS_NODE;
 // Reproduce Explorer's stale PATH: native Codex must be found from installation.
 env.PATH=[path.join(process.env.SystemRoot,'System32'),path.join(process.env.ProgramFiles,'PowerShell','7')].join(path.delimiter);
 const app=await _electron.launch({...(process.env.NIGHTSHIFT_EXECUTABLE?{executablePath:process.env.NIGHTSHIFT_EXECUTABLE,args:[]}:{args:[root]}),env});try{
  const page=await app.firstWindow();await page.getByRole('button',{name:'Talk to Hana',exact:true}).waitFor();const status=await page.evaluate(()=>window.nightshift.runtimeStatus());assert.equal(status.connected,true,status.description);
  const hana=await page.evaluate(()=>window.nightshift.run('p','hana','discuss','We are designing a game dash: tap Shift, move forward briefly, then return to normal speed. Suggest a short notebook draft with two steps and one acceptance check, ask whether I want it written, and do not save it yet. Keep your reply to two sentences.'));assert.equal(hana.status,'completed');assert.ok(hana.notebookDraft?.steps?.length);assert.equal((await page.evaluate(()=>window.nightshift.load())).notes.length,0);console.log('LIVE HANA PASS:',JSON.stringify({status:hana.status,model:hana.model,structuredDraft:true,savedWithoutConfirmation:false}));
  const aki=await page.evaluate(()=>window.nightshift.run('p','aki','discuss','Read only README.md in this selected project, then reply with its fixture marker exactly. Do not edit any files, run tests, or access any other folders.'));assert.equal(aki.status,'completed');assert.match(aki.text,/NIGHTSHIFT-REPAIRED-OK/);assert.equal(fs.readFileSync(path.join(game,'README.md'),'utf8'),'Fixture marker: NIGHTSHIFT-REPAIRED-OK\n');console.log('LIVE AKI PASS:',JSON.stringify({status:aki.status,model:aki.model,readSelectedFixture:true,fixtureUnchanged:true}));
  console.log('LIVE CODEX PASS: stale desktop PATH, sign-in, Hana structured confirmation, Aki read-only project access; two inference turns');
 }finally{await app.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
