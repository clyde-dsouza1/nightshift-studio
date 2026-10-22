const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {instructions}=require('../desktop/roles.cjs');
const {languagePolicy}=require('../desktop/language.cjs');
const {Store}=require('../desktop/store.cjs');
test('clean overrides high intensity, and modes never relax authority',()=>{
 const clean=languagePolicy('nagi',{languageMode:'clean',languageIntensity:{nagi:100}});
 assert.match(clean,/regardless of individual intensity/);
 for(const languageMode of ['clean','casual','unfiltered']){
  const policy=instructions('nagi','',{languageMode});
  assert.match(policy,/permissions, privacy, security/);assert.match(policy,/never independently authorize development/);
  assert.match(policy,/Do not alter quoted user content, code/);
 }
 assert.match(languagePolicy('nagi'),/Keep swearing occasional/);
 assert.match(languagePolicy('hana',{languageMode:'unfiltered'}),/rare, restrained/);
 assert.match(languagePolicy('nagi',{languageMode:'unfiltered'}),/expressive strong/);
 assert.match(languagePolicy('aki',{languageIntensity:{aki:0}}),/Avoid profanity/);
});
test('settings persist across restart without changing user records; next prompt uses new preferences',()=>{
 const dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('language-'));let store=new Store(dir);
 const note={id:'original',audience:'private',scope:'studio',title:'Original words',body:'damn code: const shit = 1;',version:1};
 store.put('notes',note);store.put('settings',{id:'settings',languageMode:'unfiltered',languageIntensity:{aki:45,hana:20,nagi:95}});store.close();store=new Store(dir);
 const settings=store.loadAll().settings[0];assert.equal(settings.languageMode,'unfiltered');assert.deepEqual(store.loadAll().notes[0],note);
 assert.match(instructions('nagi','',settings),/Stronger language is welcome/);
 store.put('settings',{...settings,languageMode:'clean'});assert.match(instructions('nagi','',store.loadAll().settings[0]),/regardless of individual intensity/);store.close();
});
