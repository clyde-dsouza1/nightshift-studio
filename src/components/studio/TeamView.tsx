import { useEffect, useRef, useState } from "react";
import { Users, Send, Square, ArrowRight, ChevronDown, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useStudio } from "@/lib/studio/store";
import {ArtifactViewer} from './ArtifactViewer';
import { AGENTS } from "@/lib/studio/model";

export function TeamView() {
  const { snap, projectId, actions, busy, runtimeActivity } = useStudio();
  const [roomId, setRoomId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const endRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const rooms = snap.teamRooms.filter((room) => room.projectId === projectId).sort((a, b) => b.createdAt - a.createdAt);
  const room = rooms.find((entry) => entry.id === roomId) ?? rooms[0];
  const messages = snap.teamMessages.filter((message) => message.roomId === room?.id).sort((a, b) => a.createdAt - b.createdAt);
  const draftKey = `nightshift.team-draft.${projectId}`;
  const text = drafts[draftKey] ?? localStorage.getItem(draftKey) ?? "";
  const setText = (value: string) => { localStorage.setItem(draftKey, value); setDrafts((old) => ({ ...old, [draftKey]: value })); };
  const start = () => {
    if (!text.trim()) return;
    if(room?.kind==='studio-work'&&room.status==='running'){const update=text.trim();setText("");void actions.commentInRoom(room.id,update).catch(e=>toast.error(e.message));return;}
    if(busy)return;
    const brief = text.trim(); setText(""); setRoomId(null);
    void actions.startTeam(brief).catch((error) => toast.error(String(error.message)));
  };
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [messages.length, room?.status]);
  return <section className="conversation-pane team-pane">
    <div className="conversation-heading"><div className="flex items-center gap-3"><span className="agent-initial"><Users className="h-5 w-5" /></span><div><p className="font-display text-lg font-bold">Studio Room</p><p className="text-xs text-muted-foreground">Aki keeps the conversation moving.</p></div></div>
      {rooms.length > 0 && <details ref={menuRef} className="popover-menu ml-auto"><summary className="btn btn-ghost text-xs" aria-label="Choose team conversation">Past conversations<ChevronDown className="h-3.5 w-3.5" /></summary><div className="menu-surface right-0 max-h-[50vh] w-[290px] overflow-y-auto">{rooms.map((entry) => <button key={entry.id} className={entry.id === room?.id ? "bg-selected" : ""} onClick={() => { setRoomId(entry.id); if (menuRef.current) menuRef.current.open = false; }}><span className="min-w-0 text-left"><span className="block truncate font-bold">{entry.title}</span><span className="text-[11px] text-muted-foreground">{new Date(entry.createdAt).toLocaleDateString()} · {entry.status}</span></span></button>)}</div></details>}
    </div>
    <div className="message-scroll" aria-live="polite"><div className="conversation-column">
      {room&&messages.some(m=>m.kind==='handoff')&&<details className="panel mb-4 p-4"><summary className="cursor-pointer text-sm font-bold">How this task moved · {room.status}</summary><ol className="mt-4 space-y-3">{messages.filter(m=>m.kind==='handoff'||m.kind==='summary').map(m=><li key={m.id} className="text-sm"><span className="flex items-center gap-2 font-bold text-primary">{AGENTS.find(a=>a.id===m.agentId)?.name??'Studio'}<ArrowRight className="handoff-ink h-4 w-4"/>{m.kind==='summary'?'You':AGENTS.find(a=>a.id===m.recipientId)?.name}</span><p className="mt-1 text-muted-foreground">{m.text}</p></li>)}</ol><p className="mt-3 text-xs text-muted-foreground">Recorded handoffs and results. Discussion is not implementation approval.</p></details>}
      {!room && <div className="desk-welcome"><p className="eyebrow">Team room</p><h2>Good ideas deserve a second pair of eyes.</h2><p>Give Aki one clear task. She'll route a specialist, bring the findings to another department and record the actual deliverable. Their collaboration stays here.</p><p className="mt-4 text-xs text-muted-foreground">Assigned work opens its own room. Aki routes a specialist, another department reviews, and the studio writes a text deliverable. Project-file changes need separate approval. At most five model turns.</p></div>}
      {room && <div className="team-brief-heading"><p className="eyebrow">{new Date(room.createdAt).toLocaleDateString()}</p><h2>{room.title}</h2><span className={`team-state ${room.status === "failed" ? "text-peach" : "text-muted-foreground"}`}>{room.status === "running" ? <span className="activity-dot" /> : room.status === "completed" ? <CheckCircle2 className="h-3.5 w-3.5 text-sage" /> : <AlertCircle className="h-3.5 w-3.5" />}{room.status === "running" ? "In conversation" : room.status === "completed" ? room.kind?"Work complete":"Discussion complete" : room.status === "stopped" ? "Discussion stopped" : "Needs attention"}</span></div>}
      {messages.map((message) => { const agent = AGENTS.find((a) => a.id === message.agentId); const recipient = AGENTS.find((a) => a.id === message.recipientId); return <article key={message.id} className={`team-message ${message.kind === "status" ? "is-status" : ""} ${message.kind === "summary" ? "is-summary" : ""}`}><div className="team-message-header"><span className="agent-initial h-8 w-8 text-xs">{agent?.initial ?? (message.agentId === "owner" ? "Y" : "N")}</span><span className="font-bold">{agent?.name ?? (message.agentId === "owner" ? "You" : "Studio")}</span>{recipient && <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><ArrowRight className="handoff-ink h-3 w-3" />{recipient.name}</span>}<span className="ml-auto text-[10px] text-muted-foreground">{message.kind === "summary" ? "Wrap-up" : new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></div><div className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</div>{message.artifactId&&message.taskId&&<ArtifactViewer taskId={message.taskId} artifactId={message.artifactId}/>}{message.model && <p className="mt-2 text-[10px] text-muted-foreground">{message.model}</p>}</article>; })}
      {room?.status === "running" && <div className="team-working"><span className="activity-dot" /><span>{runtimeActivity || "The crew is working through the brief…"}</span><button className="btn btn-ghost ml-auto text-xs" onClick={() => void actions.stopWork()}><Square className="h-3 w-3" />Stop</button></div>}
      {room?.error && <p role="alert" className="panel p-4 text-sm text-peach">{room.error}</p>}
      <div ref={endRef} />
    </div></div>
    <form className="composer-wrap" onSubmit={(event) => { event.preventDefault(); start(); }}><div className="composer"><textarea aria-label="Team brief" rows={2} value={text} onChange={(event) => setText(event.target.value)} placeholder="Give the team one clear task…" onKeyDown={(event) => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); start(); } }} /><div className="composer-footer"><span className="text-xs text-muted-foreground">One task · real contributions · recorded deliverable</span><span className="composer-hint ml-auto">Ctrl + Enter</span><button className="send-button" disabled={(busy && !(room?.kind==='studio-work'&&room.status==='running')) || !text.trim()} aria-label={room?.status==="running"?"Add to active task":"Assign studio task"}><Send className="h-4 w-4" /></button></div></div></form>
  </section>;
}
