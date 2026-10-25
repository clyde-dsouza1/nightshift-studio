const crypto=require('node:crypto');
const id=prefix=>prefix+'_'+crypto.randomUUID();
const TASK_STATES=['running','completed','failed','stopped','needs-review'];
const {ArtifactFiles,validArtifact}=require('./artifacts.cjs');
const {HEADS,specialist,validateAssignment}=require('./specialists.cjs');
const KINDS=['implementation','team-review','note-review','research','studio-work'];
const list=(value,max)=>Array.isArray(value)&&value.length<=max;
const short=(value,max=4000)=>typeof value==='string'&&value.trim().length>0&&value.length<=max;
const stages=['discussed-idea','captured-draft','approved-design','approved-implementation','verified-result'];
function validateTask(task){
 if(task.sourceNoteIds!==undefined&&(!Array.isArray(task.sourceNoteIds)||task.sourceNoteIds.length>256||task.sourceNoteIds.some(id=>typeof id!=='string'||!id.trim()||id.length>150)))throw Error('Invalid task source references.');
 if(task.handoff){const h=task.handoff;if(h.source!=='hana'||h.destination!=='aki'||h.approval!=='proposal-only'||h.originalNote?.audience!=='shared'||h.originalNote?.id!==h.proposal?.noteId||h.originalNote.version!==h.proposal.sourceVersion||h.proposal.projectId!==task.projectId||!Array.isArray(h.approvedDecisionIds))throw Error('Invalid handoff snapshot');}
 if(task.schemaVersion===undefined)return; // Existing planning records retain their legacy schema.
 if(task.schemaVersion!==1)throw Error('Unsupported execution schema');
 if(!TASK_STATES.includes(task.status)||typeof task.projectId!=='string'||typeof task.owner!=='string'||!KINDS.includes(task.kind)||!Array.isArray(task.evidence)||!task.context||task.context.project?.id!==task.projectId||typeof task.request!=='string'||!['unverified','owner-reviewed'].includes(task.verification))throw Error('Invalid execution task');
 if(task.verification==='owner-reviewed'&&!task.evidence.some(e=>e.source==='owner'&&typeof e.text==='string'&&e.text.trim()))throw Error('Review requires owner evidence');
 if(task.assignments!==undefined){if(!list(task.assignments,2))throw Error('Delegation limit exceeded.');for(const a of task.assignments)validateAssignment(a);}
 if(task.artifacts!==undefined&&(!list(task.artifacts,16)||!task.artifacts.every(a=>validArtifact(a)&&a.taskId===task.id&&a.projectId===task.projectId)||new Set(task.artifacts.map(a=>a.id)).size!==task.artifacts.length))throw Error('Invalid task artifacts.');
 if(task.approvals!==undefined&&(!list(task.approvals,32)||!task.approvals.every(a=>short(a.id,150)&&stages.includes(a.stage)&&['requested','approved','rejected','superseded'].includes(a.status)&&a.by==='owner'&&short(a.reason,2000)&&Number.isFinite(a.createdAt))))throw Error('Invalid task approval.');
 if(task.handoffs!==undefined&&(!list(task.handoffs,32)||!task.handoffs.every(h=>short(h.id,150)&&HEADS.includes(h.from)&&HEADS.includes(h.to)&&h.from!==h.to&&short(h.summary)&&list(h.artifactIds,16)&&h.artifactIds.every(id=>(task.artifacts||[]).some(a=>a.id===id))&&Number.isFinite(h.createdAt))))throw Error('Invalid task handoff.');
 if(task.evidence.length>1000)throw Error('Task evidence limit exceeded.');
}
class StudioEngine {
 constructor(store,notify=()=>{}){this.store=store;this.notify=notify;this.running=false;this.artifactFiles=new ArtifactFiles(store);}
 event(task,type,detail){if(!short(type,100)||!/^[a-z][a-z0-9.-]+$/.test(type)||detail!==undefined&&JSON.stringify(detail).length>12000)throw Error('Invalid task event.');return {id:id('event'),projectId:task.projectId,taskId:task.id,type,summary:`${task.kind}: ${task.title} → ${task.status}`,provenance:'system',refId:task.id,...(detail===undefined?{}:{detail}),createdAt:Date.now()};}
 save(task,type,detail){validateTask(task);const event=this.event(task,type,detail);this.store.db.exec('BEGIN IMMEDIATE');try{this.store.put('tasks',task);this.store.put('events',event);this.store.db.exec('COMMIT');}catch(error){this.store.db.exec('ROLLBACK');throw error;}try{this.notify('tasks-updated','');}catch{}return task;}
 task(taskId,active=true){const state=this.store.loadAll(),task=state.tasks.find(t=>t.id===taskId&&t.schemaVersion===1);if(!task||!state.projects.some(p=>p.id===task.projectId&&p.status==='active'))throw Error('Task project is unavailable.');if(active&&task.status!=='running')throw Error('Task is not running.');return task;}
 begin(projectId,owner,kind,request,options={}){
  if(this.running||this.store.loadAll().tasks.some(t=>t.schemaVersion===1&&t.status==='running'))throw Error('A task is already running. Finish or stop it first.');
  if(!short(request,100000)||!HEADS.includes(owner)||!KINDS.includes(kind))throw Error('Invalid task request');
  if(!this.store.loadAll().projects.some(p=>p.id===projectId&&p.status==='active'))throw Error('Project unavailable');
  if(!options||typeof options!=='object'||Array.isArray(options)||Object.keys(options).some(k=>!['specialistId','assignments'].includes(k)))throw Error('Invalid task options.');
  const assignments=options.assignments|| (options.specialistId?[{specialistId:options.specialistId,headId:specialist(options.specialistId).headId,question:request.slice(0,4000),depth:1}]:[]);
  if(!list(assignments,2))throw Error('Delegation limit exceeded.');for(const a of assignments)validateAssignment(a);
  if(new Set(assignments.map(a=>a.specialistId)).size!==assignments.length)throw Error('Duplicate specialist assignment.');
  const context=this.store.agentContext(projectId,owner),sources=require('./idea-capture.cjs').inferenceSources(context);if(sources.length>256)throw Error('Narrow the shared project context before starting this task.');
  const now=Date.now(),task={id:id('execution'),schemaVersion:1,projectId,owner,kind,title:request.slice(0,100),request,detail:request,status:'running',context,sourceNoteIds:[...new Set(sources.map(s=>s.id))],dependencies:[],evidence:[],verification:'unverified',...(assignments.length?{assignments}:{}),createdAt:now,updatedAt:now};
  this.save(task,'task.started');this.running=true;return task;
 }
 recordEvent(taskId,type,detail){const task=this.task(taskId);return this.save({...task,updatedAt:Date.now()},type,detail);}
 trackSources(taskId,sources){const task=this.task(taskId);require('./idea-capture.cjs').assertSources(this.store,task.projectId,sources);const sourceNoteIds=[...new Set([...(task.sourceNoteIds||[]),...sources.map(s=>s.id)])];if(JSON.stringify(sourceNoteIds)===JSON.stringify(task.sourceNoteIds))return task;return this.save({...task,sourceNoteIds,updatedAt:Date.now()},'task.sources-tracked',{count:sourceNoteIds.length});}
 assign(taskId,assignment){const task=this.task(taskId);validateAssignment(assignment);const existing=task.assignments||[];if(existing.some(a=>a.specialistId===assignment.specialistId))throw Error('Duplicate specialist assignment.');return this.save({...task,assignments:[...existing,assignment],updatedAt:Date.now()},'task.specialist-assigned',{specialistId:assignment.specialistId,headId:assignment.headId});}
 recordApproval(taskId,input){const task=this.task(taskId);if(!input||Object.keys(input).some(k=>!['stage','status','by','reason'].includes(k))||input.stage==='verified-result')throw Error('Verification must come from explicit review or host evidence, not an approval label.');const approval={...input,id:id('approval'),createdAt:Date.now()};return this.save({...task,approvals:[...(task.approvals||[]),approval],updatedAt:Date.now()},'task.approval-recorded',approval);}
 recordHandoff(taskId,input){const task=this.task(taskId);if(!input||Object.keys(input).some(k=>!['from','to','summary','artifactIds'].includes(k)))throw Error('Invalid task handoff.');const handoff={...input,artifactIds:input.artifactIds||[],id:id('handoff'),createdAt:Date.now()};return this.save({...task,handoffs:[...(task.handoffs||[]),handoff],updatedAt:Date.now()},'task.handoff-recorded',handoff);}
 recordArtifact(taskId,input){const task=this.task(taskId);if((task.artifacts||[]).length>=16)throw Error('Task artifact limit exceeded.');const artifact=this.artifactFiles.create(task,input);try{const observation=this.artifactFiles.inspect(task,artifact);if(observation.status!=='hash-matched')throw Error('Artifact changed before it was recorded.');this.save({...task,artifacts:[...(task.artifacts||[]),artifact],evidence:[...task.evidence,{...observation,id:id('evidence')}],updatedAt:Date.now()},'task.artifact-recorded',{artifactId:artifact.id,sha256:artifact.sha256,bytes:artifact.bytes,claim:'artifact-content'});return artifact;}catch(error){try{this.artifactFiles.remove(task,artifact);}catch{}throw error;}}
 inspectArtifact(taskId,artifactId){const task=this.task(taskId,false),artifact=(task.artifacts||[]).find(a=>a.id===artifactId);if(!artifact)throw Error('Artifact unavailable for this task.');const observation=this.artifactFiles.inspect(task,artifact);this.save({...task,evidence:[...task.evidence,{...observation,id:id('evidence')}],updatedAt:Date.now()},'task.artifact-inspected',observation);return observation;}
 readArtifact(taskId,artifactId){const task=this.task(taskId,false),artifact=(task.artifacts||[]).find(a=>a.id===artifactId);if(!artifact)throw Error('Artifact unavailable for this task.');const notes=this.store.loadAll().notes;for(const id of artifact.sourceIds)if(!notes.some(n=>n.id===id&&!n.archived&&n.audience==='shared'&&(n.scope==='studio'||n.projectId===task.projectId)))throw Error('An artifact source is no longer shared. Review its privacy before reopening this artifact.');const {text,...observation}=this.artifactFiles.inspect(task,artifact,true);return {artifact,text,observation};}
 finish(taskId,result){const task=this.task(taskId);if(!result||!['completed','interrupted','stopped','cancelled','failed'].includes(result.status))throw Error('The worker returned no valid completion status. Inspect the project before retrying.');const stopped=['interrupted','stopped','cancelled'].includes(result.status),failed=result.status==='failed';const next={...task,status:stopped?'stopped':failed?'failed':'completed',operations:Array.isArray(result.operations)?result.operations.slice(0,1000):[],result:{text:String(result.text||result.summary||result.interpretation||'Completed without a text result.').slice(0,60000),model:result.model},error:result.error,updatedAt:Date.now(),completedAt:Date.now()};this.save(next,'task.'+next.status);this.running=false;return {...result,taskId};}
 recover(){for(const task of this.store.loadAll().tasks.filter(t=>t.schemaVersion===1&&t.status==='running'))this.save({...task,status:'needs-review',error:'The app closed before completion was recorded. Inspect the project before retrying; changes may already exist.',updatedAt:Date.now(),completedAt:Date.now()},'task.interrupted');}
 async execute(projectId,owner,kind,request,work){
  const task=this.begin(projectId,owner,kind,request);
  try{return this.finish(task.id,await work(task.id));}
  catch(error){const current=this.store.loadAll().tasks.find(t=>t.id===task.id)||task,status=/cancelled|task stopped/i.test(error.message)?'stopped':'failed';this.save({...current,status,error:String(error.message).slice(0,3000),updatedAt:Date.now(),completedAt:Date.now()},'task.'+status);throw error;}finally{this.running=false;}
 }
 review(taskId,text){
  const task=this.store.loadAll().tasks.find(t=>t.id===taskId&&t.schemaVersion===1);
  if(!task||task.status!=='completed'||typeof text!=='string'||!text.trim()||text.length>5000)throw Error('Review a completed task with a short evidence note.');
  return this.save({...task,verification:'owner-reviewed',evidence:[...task.evidence,{id:id('evidence'),source:'owner',text:text.trim(),createdAt:Date.now()}],updatedAt:Date.now()},'task.owner-reviewed');
 }
}
module.exports={StudioEngine,validateTask};
