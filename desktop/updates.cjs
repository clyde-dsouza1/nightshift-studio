const {spawn}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
function githubCredential(){return new Promise((resolve,reject)=>{const child=spawn('git',['credential','fill'],{windowsHide:true,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never'},stdio:['pipe','pipe','ignore']});let raw='';const timer=setTimeout(()=>{child.kill();reject(Error('GitHub sign-in unavailable.'));},10000);child.stdout.on('data',chunk=>{raw+=chunk;if(raw.length>32768){child.kill();reject(Error('GitHub sign-in unavailable.'));}});child.on('error',()=>{clearTimeout(timer);reject(Error('GitHub sign-in unavailable.'));});child.on('close',code=>{clearTimeout(timer);const token=raw.match(/^password=(.+)$/m)?.[1]?.trim();raw='';code===0&&token?resolve(token):reject(Error('GitHub sign-in unavailable.'));});child.stdin.end('protocol=https\nhost=github.com\n\n');});}
class StudioUpdates {
 constructor({updater,version,dir,packaged,notify=()=>{},credential=githubCredential}){this.updater=updater;this.credential=credential;this.notify=notify;this.packaged=packaged;this.file=path.join(dir,'update-settings.json');let enabled=true;try{enabled=JSON.parse(fs.readFileSync(this.file,'utf8')).enabled!==false;}catch{}this.state={version,enabled,status:'idle',message:packaged?'Checks the private GitHub release feed.':'Updates are available in the installed app.',progress:0};this.checking=false;
  updater.logger=null;updater.autoDownload=true;updater.autoInstallOnAppQuit=enabled;updater.allowDowngrade=false;updater.allowPrerelease=false;
  updater.on('update-available',info=>this.set({status:'downloading',latest:info.version,message:'Downloading the new Windows build…'}));
  updater.on('update-not-available',()=>this.set({status:'current',message:'You have the latest published release.',checkedAt:Date.now()}));
  updater.on('download-progress',p=>this.set({status:'downloading',progress:Math.round(p.percent)}));
  updater.on('update-downloaded',info=>this.set({status:'ready',latest:info.version,progress:100,message:'Ready to install. Restart now, or it will install when you quit.'}));
  updater.on('error',()=>this.set({status:'error',message:'Update check or download failed. Check your GitHub access and connection, then retry.'}));
 }
 set(patch){Object.assign(this.state,patch);this.notify({...this.state});}
 preferences(enabled){if(typeof enabled!=='boolean')throw Error('Invalid update preference');fs.writeFileSync(this.file+'.tmp',JSON.stringify({enabled}));fs.renameSync(this.file+'.tmp',this.file);this.updater.autoInstallOnAppQuit=enabled;this.set({enabled});this.close();this.start();return {...this.state};}
 async check(){if(!this.packaged)return {...this.state};if(this.checking||['downloading','ready'].includes(this.state.status))return {...this.state};this.checking=true;this.set({status:'checking',message:'Checking the private repository…'});try{const token=await this.credential();this.updater.setFeedURL({provider:'github',owner:'clyde-dsouza1',repo:'nightshift-studio',private:true,token});await this.updater.checkForUpdates();}catch{this.set({status:'error',message:'Could not reach the private release feed. Git for Windows must be signed in to GitHub with access to this repository.'});}finally{this.checking=false;}return {...this.state};}
 start(){if(!this.packaged||!this.state.enabled)return;this.initial=setTimeout(()=>void this.check(),15000);this.timer=setInterval(()=>{if(this.state.enabled)void this.check();},4*60*60*1000);this.initial.unref?.();this.timer.unref?.();}
 close(){clearTimeout(this.initial);clearInterval(this.timer);}
}
module.exports={StudioUpdates,githubCredential};
