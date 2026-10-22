type StudioModel = {id:string;name:string;isDefault?:boolean};
type StudioConnection = {available?:boolean;connected:boolean;description:string};
type StudioIntegrations = {blender:{available:boolean;path?:string;version?:string};project:{engine:string;version?:string;descriptor?:string;assetsPath?:string;liveEditor:boolean;details:string}};
interface Window {nightshift:{
 updateStatus():Promise<import('./components/studio/UpdateSettings').UpdateState>;
 checkUpdates():Promise<import('./components/studio/UpdateSettings').UpdateState>;
 updatePreferences(enabled:boolean):Promise<import('./components/studio/UpdateSettings').UpdateState>;
 installUpdate():Promise<void>;
 onUpdate(callback:(state:import('./components/studio/UpdateSettings').UpdateState)=>void):()=>void;
 load():Promise<any>;put(store:string,record:any):Promise<void>;replace(snapshot:any):Promise<void>;
 info():Promise<{dataDir:string;memoryDir:string;database:string;mirrorError:string|null}>;
 pickFolder():Promise<string|null>;openData():Promise<string>;backup():Promise<string>;
 runtimeStatus():Promise<StudioConnection>;
 reviewTask(taskId:string,text:string):Promise<any>;
 run(project:string,agent:string,mode:string,prompt:string):Promise<{text:string;status:string;model?:string;provenance?:"model"|"tool";notebookDraft?:import('./lib/studio/model').Message['notebookDraft'];notebookNoteId?:string}>;
 acceptNotebookOffer(projectId:string,messageId:string):Promise<any>;
 research(projectId:string,agentId:string,question:string,urls:string[]):Promise<{status:string;text:string;noteId:string}>;
 teamRun(project:string,prompt:string):Promise<any>;stop():Promise<void>;
 reviewNote(project:string,noteId:string):Promise<any>;
 models(provider?:string):Promise<StudioModel[]>;
 connections():Promise<{codex:StudioConnection;openai:{configured:boolean};anthropic:{configured:boolean};secureStorage:boolean}>;
 saveKey(provider:string,key:string):Promise<void>;clearKey(provider:string):Promise<void>;
 testConnection(provider:string):Promise<{ok:boolean;message:string;models:StudioModel[]}>;
 integrations(projectId:string):Promise<StudioIntegrations>;
 blender(projectId:string,operation:'inspect'|'create-starter',relativePath?:string):Promise<{summary:string;artifacts:{kind:string;label:string;path:string}[];outputDir:string}>;
 pickArt(agentId:string):Promise<string|null>;
 importAsset(projectId:string):Promise<any>;openAsset(projectId:string,assetId:string):Promise<string>;
 onRuntime(callback:(event:{type:string;text?:string})=>void):()=>void;
};}
