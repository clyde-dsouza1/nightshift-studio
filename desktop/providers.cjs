const fs=require('node:fs'),path=require('node:path');
const PROVIDERS=['openai','anthropic'];
class Vault {
 constructor(dir,secure){this.file=path.join(dir,'credentials.vault');this.secure=secure;}
 available(){return this.secure.isEncryptionAvailable()&&this.secure.getSelectedStorageBackend?.()!=='basic_text';}
 load(){if(!fs.existsSync(this.file))return {};try{const data=JSON.parse(fs.readFileSync(this.file,'utf8'));if(!data||typeof data!=='object'||Array.isArray(data)||Object.entries(data).some(([p,v])=>!PROVIDERS.includes(p)||typeof v!=='string'))throw Error();return data;}catch{throw Error('Credential vault could not be read. Restore its backup before changing keys.');}}
 has(provider){return Boolean(this.load()[provider]);}
 save(provider,key){if(typeof key==='string')key=key.trim();if(!PROVIDERS.includes(provider)||typeof key!=='string'||key.length<8||key.length>4096||/[\r\n]/.test(key))throw Error('Enter a valid provider API key.');if(!this.available())throw Error('Windows credential encryption is unavailable. The key was not saved.');const data=this.load();data[provider]=this.secure.encryptString(key.trim()).toString('base64');this.write(data);}
 get(provider){if(!PROVIDERS.includes(provider)||!this.available())throw Error('Encrypted API key unavailable.');const value=this.load()[provider];if(!value)throw Error(`Add a ${provider==='openai'?'OpenAI':'Claude'} API key in Settings → Models.`);return this.secure.decryptString(Buffer.from(value,'base64'));}
 clear(provider){if(!PROVIDERS.includes(provider))throw Error('Unknown provider');const data=this.load();delete data[provider];this.write(data);}
 write(data){fs.writeFileSync(this.file+'.tmp',JSON.stringify(data),{mode:0o600});fs.renameSync(this.file+'.tmp',this.file);}
}
class Providers {
 constructor(vault,fetcher=fetch){this.vault=vault;this.fetcher=fetcher;}
 async request(provider,route,body,signal){const key=this.vault.get(provider);const headers=provider==='anthropic'?{'x-api-key':key,'anthropic-version':'2023-06-01'}:{Authorization:'Bearer '+key};
  const response=await this.fetcher((provider==='anthropic'?'https://api.anthropic.com':'https://api.openai.com')+route,{method:body?'POST':'GET',headers:{...headers,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:signal?AbortSignal.any([signal,AbortSignal.timeout(120000)]):AbortSignal.timeout(30000)});
  if(!response.ok)throw Error(`${provider==='anthropic'?'Claude':'OpenAI'} request failed (${response.status}). Check the key, billing, selected model and provider limits.`);
  const reader=response.body?.getReader();let raw='',bytes=0;
  if(reader){const decoder=new TextDecoder();for(;;){const part=await reader.read();if(part.done)break;bytes+=part.value.length;if(bytes>2000000){await reader.cancel();throw Error('Provider response exceeded the allowed size.');}raw+=decoder.decode(part.value,{stream:true});}raw+=decoder.decode();}else raw=await response.text();
  try{return JSON.parse(raw);}catch{throw Error('Provider returned an invalid response.');}
 }
 async models(provider){const result=await this.request(provider,'/v1/models'+(provider==='anthropic'?'?limit=100':''));const models=(result.data||[]).filter(m=>provider!=='openai'||/^(gpt-|o[134](?:-|$)|chatgpt-)/.test(m.id)).map(m=>({id:m.id,name:m.display_name||m.id}));return models.sort((a,b)=>a.name.localeCompare(b.name));}
 async reply(provider,model,system,prompt,signal,maxTokens=1800){if(!model)throw Error('Choose a model in Settings → Models first.');
  const body=provider==='anthropic'?{model,max_tokens:maxTokens,system,messages:[{role:'user',content:prompt}]}:{model,instructions:system,input:prompt,max_output_tokens:maxTokens,store:false};
  const result=await this.request(provider,provider==='anthropic'?'/v1/messages':'/v1/responses',body,signal);
  if(result.status&&result.status!=='completed')throw Error('OpenAI did not complete this response ('+result.status+').');
  if(provider==='anthropic'&&result.stop_reason==='max_tokens')throw Error('Claude reached the output limit. Ask for a smaller response.');
  const text=provider==='anthropic'?(result.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('\n'):(result.output||[]).filter(o=>o.type==='message').flatMap(o=>o.content||[]).filter(c=>c.type==='output_text').map(c=>c.text).join('\n');
  if(!text)throw Error('Provider returned no text response.');return {text,status:'completed',model,usage:result.usage};
 }
}
module.exports={Vault,Providers};
