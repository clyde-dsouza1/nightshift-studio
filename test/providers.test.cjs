const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Vault,Providers}=require('../desktop/providers.cjs');const {Store}=require('../desktop/store.cjs');
const dir=()=>fs.mkdtempSync(require('./helpers.cjs').tempPrefix('provider-'));
const secure={isEncryptionAvailable:()=>true,encryptString:s=>Buffer.from([...s].reverse().join('')),decryptString:b=>[...b.toString()].reverse().join('')};
test('credentials are kept in the separate encrypted vault, never studio exports; unavailable encryption refuses saves',()=>{
 const root=dir(),vault=new Vault(root,secure);vault.save('openai','test-secret-keys-732');assert.ok(!fs.readFileSync(vault.file,'utf8').includes('test-secret-keys-732'));assert.equal(vault.get('openai'),'test-secret-keys-732');const store=new Store(root);assert.throws(()=>store.put('settings',{id:'settings',apiKey:'bad'}));const backup=fs.readFileSync(store.backup(),'utf8');assert.ok(!backup.includes('test-secret-keys-732'));vault.clear('openai');assert.equal(vault.has('openai'),false);store.close();assert.throws(()=>new Vault(dir(),{isEncryptionAvailable:()=>false}).save('openai','test-secret'));
});
test('API requests use native fixed provider endpoints and preserve selected model; failures do not echo credentials',async()=>{
 const vault=new Vault(dir(),secure);vault.save('anthropic','test-secret-claude');vault.save('openai','test-secret-openai');const calls=[];
 const api=new Providers(vault,async(url,options)=>{calls.push({url,options});return new Response(JSON.stringify(url.includes('anthropic')?{content:[{type:'text',text:'Claude reply'}],stop_reason:'end_turn'}:{status:'completed',output:[{type:'message',content:[{type:'output_text',text:'OpenAI reply'}]}]}));});
 assert.equal((await api.reply('anthropic','chosen-claude','system','task',new AbortController().signal)).text,'Claude reply');assert.equal((await api.reply('openai','chosen-gpt','system','task',new AbortController().signal)).text,'OpenAI reply');assert.equal(JSON.parse(calls[0].options.body).model,'chosen-claude');assert.equal(calls[1].url,'https://api.openai.com/v1/responses');assert.equal(calls[0].options.headers['x-api-key'],'test-secret-claude');
 const bad=new Providers(vault,async()=>new Response('test-secret-openai',{status:401}));await assert.rejects(()=>bad.models('openai'),e=>!e.message.includes('test-secret-openai')&&e.message.includes('401'));
});
