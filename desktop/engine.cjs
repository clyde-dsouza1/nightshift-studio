const crypto=require('node:crypto');
const id=prefix=>prefix+'_'+crypto.randomUUID();
const TASK_STATES=['running','completed','failed','stopped','needs-review'];
function validateTask(task){
 if(task.handoff){const h=task.handoff;if(h.source!=='hana'||h.destination!=='aki'||h.approval!=='proposal-only'||h.originalNote?.audience!=='shared'||h.originalNote?.id!==h.proposal?.noteId||h.originalNote.version!==h.proposal.sourceVersion||h.proposal.projectId!==task.projectId||!Array.isArray(h.approvedDecisionIds))throw Error('Invalid handoff snapshot');}
 if(task.schemaVersion===undefined)return; // Existing planning records retain their legacy schema.
 if(task.schemaVersion!==1)throw Error('Unsupported execution schema');
 if(!TASK_STATES.includes(task.status)||typeof task.projectId!=='string'||typeof task.owner!=='string'||!['implementation','team-review','note-review','research'].includes(task.kind)||!Array.isArray(task.evidence)||!task.context||task.context.project?.id!==task.projectId||typeof task.request!=='string'||!['unverified','owner-reviewed'].includes(task.verification))throw Error('Invalid execution task');
 if(task.verification==='owner-reviewed'&&!task.evidence.some(e=>e.source==='owner'&&typeof e.text==='string'&&e.text.trim()))throw Error('Review requires owner evidence');
}
class StudioEngine {
 constructor(store,notify=()=>{}){this.store=store;this.notify=notify;this.running=false;}
 event(task,type){return {id:id('event'),projectId:task.projectId,type,summary:`${task.kind}: ${task.title} → ${task.status}`,provenance:'system',refId:task.id,createdAt:Date.now()};}
 save(task,type){validateTask(task);this.store.db.exec('BEGIN IMMEDIATE');try{this.store.put('tasks',task);this.store.put('events',this.event(task,type));this.store.db.exec('COMMIT');}catch(error){this.store.db.exec('ROLLBACK');throw error;}this.notify('tasks-updated','');return task;}
 recover(){for(const task of this.store.loadAll().tasks.filter(t=>t.schemaVersion===1&&t.status==='running'))this.save({...task,status:'needs-review',error:'The app closed before completion was recorded. Inspect the project before retrying; changes may already exist.',updatedAt:Date.now(),completedAt:Date.now()},'task.interrupted');}
 async execute(projectId,owner,kind,request,work){
  if(this.running)throw Error('A task is already running. Finish or stop it first.');
  if(typeof request!=='string'||!request.trim()||request.length>100000)throw Error('Invalid task request');
  const context=this.store.agentContext(projectId,owner),now=Date.now();
  // Snapshot only the permitted context; private notes never enter this record.
  let task={id:id('execution'),schemaVersion:1,projectId,owner,kind,title:request.slice(0,100),request,detail:request,status:'running',context,dependencies:[],evidence:[],verification:'unverified',createdAt:now,updatedAt:now};
  this.save(task,'task.started');this.running=true;
  try{const result=await work(task.id);if(!result||!['completed','interrupted','stopped','cancelled','failed'].includes(result.status))throw Error('The worker returned no valid completion status. Inspect the project before retrying.');const stopped=['interrupted','stopped','cancelled'].includes(result.status),failed=result.status==='failed';
   task={...task,status:stopped?'stopped':failed?'failed':'completed',operations:Array.isArray(result.operations)?result.operations.slice(0,1000):[],result:{text:String(result.text||result.summary||result.interpretation||'Completed without a text result.').slice(0,60000),model:result.model},error:result.error,updatedAt:Date.now(),completedAt:Date.now()};
   this.save(task,'task.'+task.status);return {...result,taskId:task.id};
  }catch(error){const status=/cancelled|task stopped/i.test(error.message)?'stopped':'failed';this.save({...task,status,error:String(error.message).slice(0,3000),updatedAt:Date.now(),completedAt:Date.now()},'task.'+status);throw error;}finally{this.running=false;}
 }
 review(taskId,text){
  const task=this.store.loadAll().tasks.find(t=>t.id===taskId&&t.schemaVersion===1);
  if(!task||task.status!=='completed'||typeof text!=='string'||!text.trim()||text.length>5000)throw Error('Review a completed task with a short evidence note.');
  return this.save({...task,verification:'owner-reviewed',evidence:[...task.evidence,{id:id('evidence'),source:'owner',text:text.trim(),createdAt:Date.now()}],updatedAt:Date.now()},'task.owner-reviewed');
 }
}
module.exports={StudioEngine,validateTask};
