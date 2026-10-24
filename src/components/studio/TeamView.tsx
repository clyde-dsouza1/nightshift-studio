import { useEffect, useRef, useState } from 'react';
import { Users, Send, Square, Plus, ChevronDown, AtSign } from 'lucide-react';
import { toast } from 'sonner';
import { useStudio } from '@/lib/studio/store';
import { AGENTS } from '@/lib/studio/model';
import { composerKeyDown } from '@/lib/studio/composer';
import { ArtifactViewer } from './ArtifactViewer';
import { ChatText } from './ChatText';
import { useChatScroll } from '@/lib/studio/useChatScroll';
export function TeamView(){
 const {snap,projectId,actions,busy,runtimeActivity,runtimeText,runtimeSpeakerId}=useStudio();
 const [roomId,setRoomId]=useState<string|null>(null),[drafts,setDrafts]=useState<Record<string,string>>({});
 const input=useRef<HTMLTextAreaElement>(null),menu=useRef<HTMLDetailsElement>(null);
 const rooms=snap.teamRooms.filter(r=>r.projectId===projectId).sort((a,b)=>(b.updatedAt||b.createdAt)-(a.updatedAt||a.createdAt));
 const room=roomId==='new'?undefined:rooms.find(r=>r.id===roomId)??rooms[0];
 const messages=snap.teamMessages.filter(m=>m.roomId===room?.id).sort((a,b)=>a.createdAt-b.createdAt);
 const {scrollRef,onScroll,unseen,jumpToLatest}=useChatScroll(`${projectId}:${room?.id??'new'}`,`${messages.at(-1)?.id??''}:${room?.status==='running'?runtimeText:''}:${room?.status}`);
 const key='nightshift.group-draft.'+projectId+'.'+(room?.id??'new'),text=drafts[key]??localStorage.getItem(key)??'';
 const setText=(value:string)=>{localStorage.setItem(key,value);setDrafts(old=>({...old,[key]:value}));};
 const mention=(name:string)=>{setText(text+(text&&!/\s$/.test(text)?' ':'')+'@'+name+' ');input.current?.focus();};
 const start=()=>{
  const value=text.trim();if(!value)return;if(value.length>(busy?4000:6000)){toast.error(busy?'Keep a mid-turn update under 4,000 characters.':'Keep a room message under 6,000 characters.');return;}jumpToLatest();
  if(busy){if(room?.status==='running'&&['group-chat','studio-work'].includes(room.kind??'')){setText('');void actions.commentInRoom(room.id,value).catch(e=>toast.error(e.message));}return;}
  setText('');
  if(/^\/task\s+/i.test(value)){setRoomId(null);void actions.startTeam(value.replace(/^\/task\s+/i,'')).catch(e=>toast.error(e.message));return;}
  const target=room?.kind==='group-chat'?room.id:null;
  if(!target)setRoomId('new');
  void actions.sendGroup(target,value).then(result=>{if(result)setRoomId(result.roomId);}).catch(e=>{if(!input.current?.value.trim())setText(value);toast.error(e.message);});
 };
 useEffect(()=>{if(roomId==='new'&&busy){const running=rooms.find(r=>r.kind==='group-chat'&&r.status==='running');if(running)setRoomId(running.id);}},[snap.teamRooms,busy,roomId]);
 useEffect(()=>{const el=input.current;if(el){el.style.height='auto';el.style.height=Math.min(180,Math.max(84,el.scrollHeight))+'px';}},[text]);
 const canInterrupt=room?.status==='running'&&['group-chat','studio-work'].includes(room.kind??'');
 return <section className="conversation-pane team-pane">
  <div className="conversation-heading"><div><p className="eyebrow">Shared channel</p><h2 className="font-display text-lg font-bold">Studio Room</h2><p className="text-xs text-muted-foreground">One conversation. Four different minds.</p></div><div className="team-room-actions flex items-center gap-2"><button className="btn btn-ghost text-xs" onClick={()=>setRoomId('new')} disabled={busy}><Plus size={14}/>New conversation</button><details ref={menu} className="popover-menu"><summary className="btn btn-ghost text-xs" aria-label="Choose team conversation">History<ChevronDown size={14}/></summary><div className="menu-surface right-0 max-h-[50vh] w-[290px] overflow-y-auto">{rooms.map(r=><button key={r.id} onClick={()=>{setRoomId(r.id);if(menu.current)menu.current.open=false;}}><span className="truncate">{r.title}</span></button>)}</div></details></div></div>
  <div className="team-participants" aria-label="Room members">{['aki','hana','nagi','reina'].map(id=>{const a=AGENTS.find(a=>a.id===id)!;return <button key={id} className="participant-chip" onClick={()=>mention(a.id)} aria-label={'Mention '+a.name}><span className="agent-initial">{a.initial}</span><span>{a.name}<small>{a.role}</small></span><AtSign size={13}/></button>;})}<button className="btn btn-ghost text-xs" onClick={()=>mention('everyone')}>Everyone</button></div>
  <div ref={scrollRef} className="message-scroll" aria-label="Studio Room conversation" onScroll={onScroll}><div className="conversation-column">
   {!room&&<div className="team-empty"><p className="eyebrow">Open conversation</p><h2>Put it in the room.</h2><p>Ask a question, challenge an idea, or bring someone into the discussion. Mention a name to hear from them directly. Nobody needs to pass your message through Aki first.</p><p className="text-xs text-muted-foreground">Unaddressed messages go to one relevant member. @everyone invites all four. Use /task when you want a specialist deliverable.</p></div>}
   {room&&<div className={room.kind==='group-chat'?'group-channel-title':'team-brief-heading'}><p className="eyebrow">{room.kind==='group-chat'?'Group conversation':'Recorded task'} · {new Date(room.createdAt).toLocaleDateString()}</p><h2>{room.title}</h2>{room.kind==='studio-work'&&room.status==='completed'&&<span>Work complete</span>}</div>}
   {messages.map(m=>{const a=AGENTS.find(a=>a.id===m.agentId),owner=m.agentId==='owner';return <article key={m.id} className={'team-message '+(owner?'is-owner':m.kind==='status'?'is-status':'is-agent')}><div className="team-message-header"><span className="agent-initial h-8 w-8 text-xs">{a?.initial??(owner?'Y':'N')}</span><span className="font-bold">{a?.name??(owner?'You':'Studio')}</span>{m.recipientId&&<span className="text-xs text-muted-foreground">@{m.recipientId}</span>}<time className="ml-auto text-[10px] text-muted-foreground">{new Date(m.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</time>{a&&<button type="button" className="team-message-reply" aria-label={'Reply to '+a.name} onClick={()=>mention(a.id)}>Reply</button>}</div><ChatText text={m.text}/>{m.artifactId&&m.taskId&&<ArtifactViewer taskId={m.taskId} artifactId={m.artifactId}/>}{owner&&room?.pendingOwnerMessageIds?.includes(m.id)&&<p className="team-pending-label">Not answered yet{m.replyRecipients?.length?' · '+m.replyRecipients.filter(id=>!m.repliedBy?.includes(id)).map(id=>'@'+id).join(' '):''}</p>}<details className="team-message-meta"><summary>Details</summary><p>{m.model??'Recorded message'}{m.specialistId?' · '+m.specialistId:''}</p></details></article>;})}
   {room?.kind==='group-chat'&&room.status==='running'&&runtimeText&&!messages.some(m=>m.agentId===(runtimeSpeakerId??room.typingAgentId)&&m.text===runtimeText)&&<article className="team-message is-agent is-streaming" aria-label="Reply in progress"><div className="team-message-header"><span className="font-bold">{AGENTS.find(a=>a.id===(runtimeSpeakerId??room.typingAgentId))?.name??'Studio'}</span><span className="activity-dot"/><span className="text-xs text-muted-foreground">Replying…</span></div><ChatText text={runtimeText}/></article>}
   {room?.status==='running'&&<div className="team-working"><span className="activity-dot"/><span>{runtimeActivity||'Reading the conversation…'}</span><button className="btn btn-ghost ml-auto text-xs" onClick={()=>void actions.stopWork()}><Square size={12}/>Stop</button></div>}
   {room?.kind==='group-chat'&&room.status!=='running'&&!!room.pendingOwnerMessageIds?.length&&<div className="team-pending"><p>{room.pendingOwnerMessageIds.length} message{room.pendingOwnerMessageIds.length===1?'':'s'} still need a reply. The turn ended before everyone could answer.</p><button className="btn btn-ghost" disabled={busy} onClick={()=>{const pending=messages.filter(m=>room.pendingOwnerMessageIds?.includes(m.id)),names=[...new Set(pending.flatMap(m=>(m.replyRecipients??[]).filter(id=>!m.repliedBy?.includes(id))))];setText((names.length?names.map(id=>'@'+id).join(' '):'')+' Please pick up my unanswered messages above.');input.current?.focus();}}>Prepare follow-up</button></div>}
   {room?.error&&<p role="alert" className="panel p-4 text-sm text-peach">{room.error}</p>}
  </div></div>
  {unseen&&<button className="chat-jump-latest btn" onClick={jumpToLatest}>Jump to latest ↓</button>}
  <form className="composer-wrap" onSubmit={e=>{e.preventDefault();start();}}><div className="composer"><textarea ref={input} aria-label="Team brief" rows={3} value={text} onChange={e=>setText(e.target.value)} placeholder={canInterrupt?'Jump in — the next speaker will see this…':'Message the room, or @mention someone…'} onKeyDown={e=>composerKeyDown(e,start)}/><div className="composer-footer"><span className="text-xs text-muted-foreground">{canInterrupt?'Unanswered updates stay marked.':'Conversation first · /task for a deliverable'}</span><span className="composer-hint ml-auto">Enter to send · Shift+Enter for a new line</span><button className="send-button" disabled={(busy&&!canInterrupt)||!text.trim()} aria-label={canInterrupt?'Add to active task':'Send to room'}><Send size={16}/></button></div></div></form>
 </section>;
}
