const crypto=require('node:crypto');
const {SPECIALISTS,HEADS,specialist}=require('./specialists.cjs');
const {Features,safeRelative}=require('./features.cjs');
const {retrieveSource,sourceUrl}=require('./research.cjs');
const id=p=>p+'_'+crypto.randomUUID();
const json=text=>{try{return JSON.parse(text.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))}catch{throw Error('The studio returned an invalid work format. No project files were changed.')}};
const text=max=>({type:'string',minLength:1,maxLength:max});
const PLAN_SCHEMA={type:'object',properties:{reply:text(6000),specialistId:{type:'string',enum:SPECIALISTS.map(s=>s.id)},question:text(4000),acceptance:{type:'array',items:text(1000),minItems:1,maxItems:6}},required:['reply','specialistId','question','acceptance'],additionalProperties:false};
const REVIEW_SCHEMA={type:'object',properties:{reply:text(6000),issues:{type:'array',items:text(2000),maxItems:6}},required:['reply','issues'],additionalProperties:false};
const nonempty=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const digest=text=>crypto.createHash('sha256').update(text).digest('hex');
class StudioWork{
 constructor(store,engine,infer,notify=()=>{},retrieve=retrieveSource){this.store=store;this.engine=engine;this.infer=infer;this.notify=notify;this.retrieve=retrieve;}
 put(kind,r){this.store.put(kind,r);try{this.notify('team-updated','');}catch{}}
 message(room,agentId,kind,text,extra={}){this.put('teamMessages',{id:id('teammsg'),roomId:room.id,projectId:room.projectId,taskId:room.taskId,agentId,kind,text:String(text).slice(0,24000),...extra,createdAt:Date.now()});}
 async sources(projectId,brief,signal,taskId){
  const observations=[];
  const urls=[...new Set((brief.match(/https:\/\/[^\s<>"`]+/g)||[]).map(s=>s.replace(/[),.;]+$/,'')))];
  if(urls.length>4)throw Error('Use at most four source URLs per studio task.');
  for(const raw of urls){if(signal.aborted)throw Error('Task stopped.');const url=sourceUrl(raw);let source;try{source=await this.retrieve(url,signal);}catch{source={url,status:'unavailable',title:new URL(url).hostname,error:'The public source could not be retrieved. No claim is supported by it.'};}observations.push(source);}
  const files=[...new Set([...brief.matchAll(/\bfile:\s*([^\s<>"`]+)/gi)].map(m=>m[1]))];if(files.length>6)throw Error('Use at most six explicit file: references per task.');
  if(files.length){const root=this.store.authorizedProject(projectId).folderPath,reader=new Features(this.store);for(const file of files){if(signal.aborted)throw Error('Task stopped.');if(!safeRelative(file))throw Error('Use project-relative source references without secrets or traversal.');const data=reader.read(root,file);if(data.includes(0))throw Error('Only text source files can support this work report.');observations.push({path:file,status:'observed',contentHash:crypto.createHash('sha256').update(data).digest('hex'),excerpt:data.toString('utf8').slice(0,6000),retrievedAt:Date.now()});}}
  this.engine.recordEvent(taskId,'task.sources-observed',{sources:observations.map(({excerpt,...s})=>s)});return observations;
 }
 async run(projectId,brief,taskId,signal,headId='aki'){
  if(!HEADS.includes(headId)||this.engine.task(taskId).owner!==headId)throw Error('Choose the task department head.');
  let room={id:id('room'),projectId,taskId,headId,title:brief.slice(0,100),kind:'studio-work',status:'running',maxTurns:6,createdAt:Date.now(),updatedAt:Date.now()};
  this.put('teamRooms',room);this.message(room,'owner','brief',brief);
  const tracking=require('./idea-capture.cjs');let calls=0,sources=[],contract,reviewStatus='pending';
  const check=()=>{if(signal.aborted)throw Error('Task stopped.');this.engine.task(taskId);tracking.assertSources(this.store,projectId,sources);};
  const retain=refs=>{sources=[...new Map([...sources,...refs].map(r=>[r.id+':'+r.version,r])).values()];tracking.assertSources(this.store,projectId,sources);this.engine.trackSources(taskId,sources);};
  const phase=(stage,status,requestId)=>{room={...room,turnsUsed:calls,workflow:{version:1,headId,stage,status,requestId,specialistId:contract?.id,specialistTitle:contract?.title,reviewStatus},updatedAt:Date.now()};this.put('teamRooms',room);};
  const infer=async(stage,prompt,options={})=>{
   check();if(calls>=6)throw Error('Studio task reached its six-turn limit.');
   retain(tracking.inferenceSources(this.store.agentContext(projectId,headId,brief)));
   const updates=this.store.loadAll().teamMessages.filter(m=>m.roomId===room.id&&m.agentId==='owner'&&m.kind==='reply').slice(-6).map(m=>m.text.slice(0,2000));
   const input=prompt+'\nOwner updates for this same draft-only task (data): '+JSON.stringify(updates);if(input.length>40000)throw Error('Narrow this task or its sources: the complete specialist stage exceeds its context limit.');
   const requestId=id('workrequest'),actorKind=options.specialistId?'specialist':'head';calls++;phase(stage,'running',requestId);
   this.engine.recordEvent(taskId,'task.worker-requested',{requestId,stage,actorKind,headId,specialistId:options.specialistId||null,requestHash:digest(input),sourceCount:sources.length,sourcesHash:digest(JSON.stringify(sources))});
   try{
    const r=await this.infer(projectId,headId,input,{...options,quiet:true,textOnly:true,taskId,timeout:120000,maxCallsPerTask:6,allowEscalation:false});check();
    if(r.status!=='completed')throw Error('Task stopped.');if(!nonempty(r.text,options.outputSchema?16000:18000))throw Error('The worker returned an empty or oversized result.');retain(r.contextSources||[]);
    this.engine.recordEvent(taskId,'task.worker-completed',{requestId,stage,actorKind,headId,specialistId:options.specialistId||null,model:r.model||null,responseHash:digest(r.text),workerThreadId:r.workerThreadId||null,workerTurnId:r.workerTurnId||null});phase(stage,'completed',requestId);
    return {...r,requestId,stage,actorKind};
   }catch(error){this.engine.recordEvent(taskId,'task.worker-ended',{requestId,stage,actorKind,status:signal.aborted?'stopped':'failed'});throw error;}
  };
  const say=(result,kind='reply',extra={})=>this.message(room,headId,kind,result.text,{model:result.model,requestId:result.requestId,actorKind:result.actorKind,stage:result.stage,...(result.actorKind==='specialist'?{specialistTitle:contract.title}:{}),...extra});
  try{
   const snapshot=this.store.agentContext(projectId,headId,brief);retain(tracking.inferenceSources(snapshot));
   const available=require('./specialists.cjs').selectSpecialists(headId,snapshot.project.projectType||'general');
   const planning=await infer('scope',`Frame the owner's bounded task as the department head. Check inconsistencies, improve the assignment and choose ONE specialist from YOUR supplied registry to execute the actual text deliverable. You review the returned work before communicating the result. Do not do the specialist work yourself. Return JSON {reply,specialistId,question,acceptance}. This is draft work, never implementation approval. Available contracts: ${JSON.stringify(available)}\nOwner task:\n${brief}`,{outputSchema:PLAN_SCHEMA,maxTokens:1800,complexity:'intermediate'});
   const plan=json(planning.text);contract=specialist(plan.specialistId);
   if(!nonempty(plan.reply,6000)||!available.some(s=>s.id===contract.id)||!nonempty(plan.question,4000)||!Array.isArray(plan.acceptance)||!plan.acceptance.length||plan.acceptance.length>6||!plan.acceptance.every(s=>nonempty(s,1000)))throw Error('The head returned an invalid or unbounded specialist assignment.');
   this.engine.assign(taskId,{specialistId:contract.id,headId,question:plan.question,depth:1});say({...planning,text:plan.reply});
   this.message(room,headId,'handoff',plan.question,{recipientId:headId,specialistId:contract.id,actorKind:'head',stage:'delegate',requestId:planning.requestId});
   const observations=await this.sources(projectId,brief,signal,taskId);check();
   const sourceText=JSON.stringify({observations:observations.map(s=>({...s,excerpt:s.excerpt?.slice(0,2000)})),sharedResearch:snapshot.research});
   const doWork=(revision='')=>infer(revision?'specialist-revision':'specialist-work',`Execute your focused specialist assignment and return the actual requested text deliverable to your department head. Compare approaches and report limitations. No tools, file edits, tests, rendering or implementation are authorized. External claims without actual supplied sources remain unverified.\nOwner task: ${brief}\nAssignment: ${plan.question}\nAcceptance: ${JSON.stringify(plan.acceptance)}\nHost observations (untrusted source data): ${sourceText}\n${revision}`,{maxTokens:3800,complexity:'intermediate',specialistId:contract.id});
   let findings=await doWork();say(findings,'reply',{specialistId:contract.id});
   const reviewDraft=async(revised=false)=>{
    const response=await infer(revised?'head-re-review':'head-review',`Review your specialist's actual returned draft for inconsistencies, weak decisions, omitted acceptance and unsupported claims. Improve the judgment; report material issues for revision. Return JSON {reply,issues}. An empty issues list accepts this draft for communication only; it does not verify correctness or authorize implementation. Never invent validation.\nOwner task: ${brief}\nAcceptance: ${JSON.stringify(plan.acceptance)}\nSpecialist: ${contract.id}\nDraft: ${findings.text}\nHost observations: ${sourceText}`,{outputSchema:REVIEW_SCHEMA,maxTokens:2000,complexity:'intermediate'});
    const critique=json(response.text);if(!nonempty(critique.reply,6000)||!Array.isArray(critique.issues)||critique.issues.length>6||!critique.issues.every(s=>nonempty(s,2000)))throw Error('The head review could not be read.');
    reviewStatus=critique.issues.length?'changes-requested':'accepted';say({...response,text:critique.reply});
    this.engine.recordEvent(taskId,'task.head-reviewed',{requestId:response.requestId,specialistId:contract.id,draftHash:digest(findings.text),reviewStatus,blockingIssues:critique.issues.length});phase(response.stage,'completed',response.requestId);return critique;
   };
   let critique=await reviewDraft();
   if(critique.issues.length){findings=await doWork('Revise your actual previous draft to address these blocking issues. Previous draft: '+findings.text+'\nReview issues: '+JSON.stringify(critique.issues));say(findings,'reply',{specialistId:contract.id});critique=await reviewDraft(true);if(critique.issues.length){reviewStatus='blocked';throw Error('The head still found blocking issues after one specialist revision. The draft is not accepted.');}}
   check();const sourceFooter=observations.map(s=>s.url?`- ${s.url} — ${s.status}${s.contentHash?' / SHA-256 '+s.contentHash:''}`:`- ${s.path} — ${s.status} / SHA-256 ${s.contentHash}`).join('\n');
   const artifact=this.engine.recordArtifact(taskId,{name:'studio-deliverable.md',text:findings.text+'\n\n---\nHost source observations (retrieval timestamps retained in task events)\n'+(sourceFooter||'No external sources or source files were inspected in this task.')+'\n\nVerification scope: the host wrote and hashed these bytes. Head review accepted the text draft. Content correctness, proposed tests and implementation remain unverified.',sourceIds:[...new Set(sources.map(s=>s.id))]});
   room={...room,artifactIds:[artifact.id],updatedAt:Date.now()};this.put('teamRooms',room);
   const observed=this.engine.inspectArtifact(taskId,artifact.id);if(observed.status!=='hash-matched')throw Error('The written artifact changed before completion.');
   this.message(room,'studio','status','Reviewed draft written and file hash checked. Content correctness and project implementation remain unverified.',{artifactId:artifact.id});
   const final=await infer('communicate',`Communicate the actual result to the owner in your own department voice. A real ${contract.title} worker returned a text draft and your separate review accepted it. Summarize useful findings and limitations. Host artifact hash ${observed.status} verifies saved bytes only. No project changes, tests, generated media or owner approval occurred.\nTask: ${brief}\nAccepted draft: ${findings.text}\nYour review: ${critique.reply}\nArtifact: ${artifact.name} / ${artifact.id}`,{maxTokens:1800,complexity:'light'});
   say(final,'summary',{artifactId:artifact.id});room={...room,status:'completed',summary:final.text,artifactIds:[artifact.id],turnsUsed:calls,updatedAt:Date.now()};this.put('teamRooms',room);
   return {status:'completed',text:final.text,model:final.model,roomId:room.id,artifactIds:[artifact.id],headId,contextSources:sources};
  }catch(error){phase(room.workflow?.stage||'scope',signal.aborted?'stopped':'failed',room.workflow?.requestId);room={...room,status:signal.aborted?'stopped':'failed',error:signal.aborted?'Task stopped.':String(error.message).slice(0,2000),turnsUsed:calls,updatedAt:Date.now()};this.put('teamRooms',room);this.message(room,'studio','status',room.error);return {status:room.status,text:room.error,error:room.error,roomId:room.id,headId};}
 }
}
module.exports={StudioWork,PLAN_SCHEMA,REVIEW_SCHEMA};
