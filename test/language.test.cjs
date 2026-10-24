const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {instructions,ROLES}=require('../desktop/roles.cjs');
const {IDENTITIES,identityPolicy}=require('../desktop/identity.cjs');
const {languagePolicy}=require('../desktop/language.cjs');
const {Store}=require('../desktop/store.cjs');
test('four stable identities separate identity voice context and task with original multi-turn examples',()=>{
 assert.deepEqual(Object.keys(IDENTITIES).sort(),['aki','hana','nagi','reina']);
 for(const [id,a] of Object.entries(IDENTITIES)){
  assert.equal(ROLES[id].role,a.role);assert.ok(Object.isFrozen(a));
  assert.equal(a.examples.length,2);for(const turns of a.examples)assert.deepEqual(turns.map(t=>t.role),['user','assistant','user','assistant']);
  const prompt=instructions(id,'Inspect the supplied artifact.');
  for(const section of ['Identity:','Voice:','Context:','Task:','Original dialogue examples'])assert.ok(prompt.includes(section));
  for(const situation of ['explanations','research','handoffs','model changes'])assert.ok(prompt.includes(situation));
  assert.match(prompt,/permissions, privacy, security/);assert.match(prompt,/never abuse the user/);assert.match(prompt,/Do not alter quoted user content, code/);
  assert.match(prompt,/general-purpose/);assert.match(prompt,/never present it as real lived experience/);
 }
 assert.match(identityPolicy('aki'),/conservative with irreversible/);assert.match(identityPolicy('hana'),/quietly assertive/);
 assert.match(identityPolicy('reina'),/demanding creative executive/);assert.match(identityPolicy('nagi'),/Do not routinely produce implementation plans/);
 assert.match(languagePolicy('nagi'),/Frequent natural strong profanity/);assert.match(languagePolicy('hana'),/Restrained contextual/);
 assert.throws(()=>instructions('unknown'));
});
test('legacy personality preferences persist harmlessly without modifying records or stable prompt output',()=>{
 const dir=fs.mkdtempSync(require('./helpers.cjs').tempPrefix('language-'));let store=new Store(dir);
 const note={id:'original',audience:'private',scope:'studio',title:'Original words',body:'damn code: const shit = 1;',version:1};
 const legacy={id:'settings',languageMode:'clean',languageIntensity:{aki:0,hana:100,nagi:0},reinaMode:'playful-authority'};
 store.put('notes',note);store.put('settings',legacy);store.close();store=new Store(dir);
 assert.deepEqual(store.loadAll().settings[0],legacy);assert.deepEqual(store.loadAll().notes[0],note);
 for(const id of Object.keys(IDENTITIES))for(const languageMode of ['clean','casual','unfiltered'])assert.equal(instructions(id,'',{...legacy,languageMode}),instructions(id));
 store.close();
});
