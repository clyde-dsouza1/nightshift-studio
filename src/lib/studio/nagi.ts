import {type Snapshot,type Note,type Message} from './model';
export function nagiIdea(snapshot:Snapshot,projectId:string,messageId:string,share:boolean,now=Date.now()):Note{
 const message=snapshot.messages.find(m=>m.id===messageId&&m.projectId===projectId&&m.agentId==='nagi'&&m.role==='agent');
 if(!message)throw Error('Choose a Nagi reply from this project.');
 const existing=snapshot.notes.find(n=>n.id==='idea_'+message.id);
 if(existing){if(existing.archived)throw Error('Restore this idea in the notebook first.');return share&&existing.audience==='private'?{...existing,audience:'shared',lifecycle:'shared-suggestion',everShared:true,version:existing.version+1,updatedAt:now}:existing;}
 const conversation=snapshot.messages.filter(m=>m.projectId===projectId&&m.agentId==='nagi'&&m.createdAt<=message.createdAt).slice(-8).map(({contextSources,ideaCapture,notebookSources,notebookIdeas,...message})=>message);
 const links=Array.from(new Set(message.text.match(/https:\/\/[^\s<>\])]+/g)||[])).slice(0,10).map((url,i)=>({id:'source_'+i,label:'Reference mentioned · unverified',url}));
 return {id:'idea_'+message.id,projectId,scope:'project',title:message.text.split('\n').find(t=>t.trim())?.replace(/^[#*\s]+/,'').slice(0,90)||'An idea with Nagi',body:message.text,checklist:[],links,audience:share?'shared':'private',lifecycle:share?'shared-suggestion':'draft',pinned:false,archived:false,version:1,everShared:share,createdAt:now,updatedAt:now,origin:{agentId:'nagi',messageId,conversation:structuredClone(conversation),mode:message.mode,referenceStatus:'unverified'}};
}
