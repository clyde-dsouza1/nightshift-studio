const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const LIMIT=128*1024;
const sha256=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
const safeId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,150}$/.test(id);
function validArtifact(a){return a&&safeId(a.id)&&safeId(a.taskId)&&typeof a.projectId==='string'&&typeof a.name==='string'&&a.name.length<=100&&a.kind==='text'&&a.storage==='studio'&&a.provenance==='host-written'&&/^[a-f0-9]{64}$/.test(a.sha256)&&Number.isInteger(a.bytes)&&a.bytes>=0&&a.bytes<=LIMIT&&Array.isArray(a.sourceIds)&&a.sourceIds.length<=256&&a.sourceIds.every(s=>typeof s==='string'&&s.length<=150)&&Number.isFinite(a.createdAt);}
function below(root,target){const rel=path.relative(root,target);return rel!==''&&!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep);}
class ArtifactFiles {
 constructor(store){this.store=store;}
 directory(projectId,taskId,create=false){
  if(!safeId(taskId))throw Error('Invalid task artifact scope.');
  const base=fs.realpathSync(this.store.dir),project=sha256(projectId).slice(0,24),dir=path.join(base,'artifacts',project,taskId);
  if(create){let current=base;for(const part of ['artifacts',project,taskId]){current=path.join(current,part);try{fs.mkdirSync(current);}catch(error){if(error.code!=='EEXIST')throw error;}const stat=fs.lstatSync(current);if(!stat.isDirectory()||stat.isSymbolicLink()||!below(base,fs.realpathSync(current)))throw Error('Artifact directory leaves studio storage.');}}
  const real=fs.realpathSync(dir);if(!below(base,real))throw Error('Artifact directory leaves studio storage.');return real;
 }
 target(task,a){if(!validArtifact(a)||a.taskId!==task.id||a.projectId!==task.projectId)throw Error('Artifact does not belong to this task.');const dir=this.directory(task.projectId,task.id);return path.join(dir,a.id+'.txt');}
 create(task,input){
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['name','text','sourceIds'].includes(k))||typeof input.name!=='string'||!/^[\p{L}\p{N} _.-]{1,100}\.(?:md|txt|json)$/u.test(input.name)||/^(?:credentials?|secrets?|private[-_ ]?key)(?:[._ -]|$)/i.test(input.name)||typeof input.text!=='string'||input.text.includes('\0')||Buffer.byteLength(input.text)>LIMIT)throw Error('Use a named UTF-8 text artifact under 128 KB.');
  const sourceIds=input.sourceIds||[];if(!Array.isArray(sourceIds)||sourceIds.length>256||new Set(sourceIds).size!==sourceIds.length||!sourceIds.every(id=>typeof id==='string'&&id.length<=150))throw Error('Invalid artifact sources.');
  const notes=this.store.loadAll().notes;for(const id of sourceIds)if(!notes.some(n=>n.id===id&&!n.archived&&n.audience==='shared'&&(n.scope==='studio'||n.projectId===task.projectId)))throw Error('Artifact sources must be current shared notes in this project or studio.');
  const data=Buffer.from(input.text,'utf8'),artifact={id:'artifact_'+crypto.randomUUID().replaceAll('-',''),taskId:task.id,projectId:task.projectId,name:input.name,kind:'text',storage:'studio',provenance:'host-written',contentVerification:'unverified',sha256:sha256(data),bytes:data.length,sourceIds,createdAt:Date.now()};
  const dir=this.directory(task.projectId,task.id,true),file=path.join(dir,artifact.id+'.txt');let fd;try{fd=fs.openSync(file,'wx',0o600);fs.writeFileSync(fd,data);fs.fsyncSync(fd);}catch(error){if(fd!==undefined){try{fs.closeSync(fd);}catch{}fd=undefined;try{fs.unlinkSync(file);}catch{}}throw error;}finally{if(fd!==undefined)fs.closeSync(fd);}return artifact;
 }
 remove(task,a){fs.unlinkSync(this.target(task,a));}
 inspect(task,a,includeText=false){
  // Resolve from host-owned identity, never an imported absolute path.
  const file=this.target(task,a),stat=fs.lstatSync(file);if(!stat.isFile()||stat.isSymbolicLink()||stat.size>LIMIT)throw Error('Artifact is not a bounded regular file.');
  const fd=fs.openSync(file,'r');let data;try{const start=fs.fstatSync(fd);if(!start.isFile()||start.size>LIMIT)throw Error('Artifact exceeds its limit.');const buffer=Buffer.alloc(LIMIT+1);let bytes=0,n;do{n=fs.readSync(fd,buffer,bytes,buffer.length-bytes,null);bytes+=n;}while(n&&bytes<buffer.length);const end=fs.fstatSync(fd);if(bytes>LIMIT||end.size!==start.size||end.mtimeMs!==start.mtimeMs)throw Error('Artifact changed during verification.');data=buffer.subarray(0,bytes);}finally{fs.closeSync(fd);}
  if(data.includes(0))throw Error('Artifact is no longer text.');const digest=sha256(data),matches=digest===a.sha256&&data.length===a.bytes;
  return {artifactId:a.id,sha256:digest,bytes:data.length,checkedAt:Date.now(),status:matches?'hash-matched':'changed',source:'host',claim:'artifact-content',limitations:'Only file content and identity were checked. Correctness, source credibility and execution were not verified.',...(includeText?{text:data.toString('utf8')}:{} )};
 }
}
module.exports={ArtifactFiles,validArtifact,LIMIT};
