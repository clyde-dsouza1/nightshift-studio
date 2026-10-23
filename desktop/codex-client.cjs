const fs=require('node:fs'),path=require('node:path');
const {spawn,spawnSync}=require('node:child_process');

// Explorer can keep an old PATH after Codex installs or updates. Resolve again
// whenever a worker starts, using only executable files in known local roots.
function discoverCodex({env=process.env,platform=process.platform,run=spawnSync}={}){
 const candidates=[];
 const found=run(platform==='win32'?'where.exe':'which',['codex'],{windowsHide:true,encoding:'utf8',timeout:3000});
 candidates.push(...String(found.stdout||'').trim().split(/\r?\n/));
 if(platform==='win32'&&env.LOCALAPPDATA){
  const root=path.join(env.LOCALAPPDATA,'OpenAI','Codex','bin');
  try{candidates.push(...fs.readdirSync(root,{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>path.join(root,e.name,'codex.exe')).filter(p=>fs.existsSync(p)).sort((a,b)=>fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs));}catch{}
 }
 if(platform==='win32'&&env.APPDATA){
  const root=path.join(env.APPDATA,'npm','node_modules','@openai');
  for(const arch of ['x86_64','aarch64'])for(const pkg of ['codex',`codex-win32-${arch==='x86_64'?'x64':'arm64'}`])candidates.push(path.join(root,pkg,'vendor',arch+'-pc-windows-msvc','codex','codex.exe'));
 }
 return candidates.find(p=>p&&(platform!=='win32'||p.toLowerCase().endsWith('.exe'))&&(()=>{try{return fs.statSync(p).isFile()}catch{return false}})());
}
function terminate(proc){
 if(!proc)return;
 if(proc.pid){if(process.platform==='win32')spawnSync('taskkill.exe',['/PID',String(proc.pid),'/T','/F'],{windowsHide:true,timeout:5000,stdio:'ignore'});else proc.kill('SIGKILL');}
 proc.stdin?.destroy();proc.stdout?.destroy();proc.stderr?.destroy();
}
class CodexClient{
 constructor({discover=discoverCodex,launch=spawn,kill=terminate,requestTimeout=60000}={}){this.discover=discover;this.launch=launch;this.kill=kill;this.requestTimeout=requestTimeout;this.seq=0;this.pending=new Map();this.proc=null;this.starting=null;this.connected=false;this.exe=null;this.initialized=false;}
 async start(){
  if(this.initialized&&this.proc)return true;
  if(this.starting)return this.starting;
  const work=(async()=>{
   this.exe=this.discover();if(!this.exe)throw Error('Codex CLI was not found. Install Codex, then use Check connection again; restarting Windows is not required.');
   const proc=this.launch(this.exe,['app-server','-c','features.multi_agent=false'],{stdio:['pipe','pipe','pipe'],windowsHide:true});this.proc=proc;let buffer='';proc.stdout.setEncoding('utf8');
   proc.stdin.on('error',()=>this.fail(Error('Codex input closed. Check the connection and retry.'),proc));
   proc.stdout.on('data',chunk=>{if(this.proc!==proc)return;buffer+=chunk;if(buffer.length>4000000)return this.fail(Error('Codex response exceeded the transport limit.'),proc);let i;while((i=buffer.indexOf('\n'))>=0){let line=buffer.slice(0,i);buffer=buffer.slice(i+1);if(!line.trim())continue;let m;try{m=JSON.parse(line)}catch{return this.fail(Error('Codex sent an unreadable protocol message.'),proc)}void this.dispatch(m,proc).catch(e=>this.fail(e,proc));}});
   proc.stderr.on('data',()=>{}); // Never persist raw diagnostics or credentials.
   proc.on('error',()=>this.fail(Error('Codex could not start. Check the connection and retry.'),proc));
   proc.on('exit',()=>this.fail(Error('Codex process stopped. Check the connection and retry.'),proc));
   await this.request('initialize',{clientInfo:{name:'nightshift_studio',title:'Nightshift Studio',version:require('../package.json').version},capabilities:{}});
   if(this.proc!==proc)throw Error('Codex connection closed during startup.');
   this.send({method:'initialized',params:{}});this.initialized=true;return true;
  })();this.starting=work;
  try{return await work;}catch(error){this.fail(error);throw error;}finally{if(this.starting===work)this.starting=null;}
 }
 send(message){if(!this.proc?.stdin?.writable)throw Error('Codex is disconnected. Check the connection and retry.');this.proc.stdin.write(JSON.stringify(message)+'\n');}
 request(method,params,{signal}={}){
  if(signal?.aborted)return Promise.reject(Error('Task stopped.'));
  const id=++this.seq;
  return new Promise((resolve,reject)=>{
   let timer;const abort=()=>this.fail(Error('Task stopped.'));
   const finish=(fn,value)=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);this.pending.delete(id);fn(value)};
   this.pending.set(id,{resolve:r=>finish(resolve,r),reject:e=>finish(reject,e)});
   timer=setTimeout(()=>this.fail(Error('Codex request timed out: '+method+'. Check the connection before retrying; work is not automatically repeated.')),this.requestTimeout);
   signal?.addEventListener('abort',abort,{once:true});
   try{this.send({id,method,params})}catch(e){this.pending.get(id)?.reject(e)}
  });
 }
 reply(id,result){this.send({id,result});}
 async dispatch(m,proc){if(this.proc!==proc)return;if(m.id!==undefined&&(m.result!==undefined||m.error)){const p=this.pending.get(m.id);if(p)m.error?p.reject(Error(m.error.message||'Codex request failed.')):p.resolve(m.result);return;}await this.receive(m);}
 async receive(){}
 onFailure(){}
 fail(error,proc=this.proc){if(proc&&proc!==this.proc)return;const old=this.proc;this.proc=null;this.initialized=false;this.connected=false;for(const p of [...this.pending.values()])p.reject(error);this.pending.clear();this.kill(old);this.onFailure(error);}
 close(){this.fail(Error('Codex connection closed.'));}
}
module.exports={CodexClient,discoverCodex};
