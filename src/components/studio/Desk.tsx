import { composerKeyDown } from "@/lib/studio/composer";
import { useChatScroll } from '@/lib/studio/useChatScroll';
import { ChatText } from './ChatText';
import WORKFLOWS from '../../../desktop/workflows.json';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Send, Square, CheckCircle2, Clock, ChevronDown, MoreHorizontal, Users, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { useStudio } from "@/lib/studio/store";
import { AGENTS, type Task } from "@/lib/studio/model";
import { AgentReaction } from "./AgentReaction";
import { turnPage } from "@/lib/studio/motion";
import { FloatingPanel } from "./FloatingPanel";
import { TaskDetails } from "./TaskDetails";
import { HanaDraft } from './HanaDraft';
import { NagiIdea } from './NagiIdea';
import {ReinaDraft,ArtbookDialog} from './ReinaArtbook';
import { ConsultChat } from './ConsultChat';
import {ArtifactViewer} from './ArtifactViewer';
import { ResearchDialog,ResearchCard } from './Research';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function Desk({ rightOpen }: { rightOpen: boolean }) {
  const { snap, project, projectId, settings, actions, busy, runtimeText, runtimeActivity, workingAgentId } = useStudio();
  const [mode, setMode] = useState<"discuss" | "implement">("discuss");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [task, setTask] = useState<Task | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  const previousAgent = useRef("");
  const crewMenu = useRef<HTMLDetailsElement>(null);
  const composeMenu = useRef<HTMLDetailsElement>(null);
  const agentId = AGENTS.some((a) => a.id === settings.selectedAgentId) ? settings.selectedAgentId! : "aki";
  const agent = AGENTS.find((a) => a.id === agentId)!;
  useLayoutEffect(() => { const order = ["aki", "hana", "nagi", "reina"]; const direction = order.indexOf(agentId) >= order.indexOf(previousAgent.current) ? 1 : -1; previousAgent.current = agentId; return turnPage(pageRef.current, direction); }, [agentId, projectId]);
  const draftId = `nightshift.draft.${projectId}.${agentId}`;
  const text = drafts[draftId] ?? localStorage.getItem(draftId) ?? "";
  const setText = (value: string) => { setDrafts((current) => ({ ...current, [draftId]: value })); localStorage.setItem(draftId, value); };
  const messages = useMemo(() => snap.messages.filter((m) => m.projectId === projectId && m.agentId === agentId).sort((a, b) => a.createdAt - b.createdAt), [snap.messages, projectId, agentId]);
  const tasks = snap.tasks.filter((t) => t.projectId === projectId).sort((a, b) => b.createdAt - a.createdAt);
  useEffect(()=>{const receive=(event:Event)=>{const d=(event as CustomEvent<{projectId:string;agentId:string;text:string}>).detail;if(!d||d.projectId!==projectId)return;const key=`nightshift.draft.${d.projectId}.${d.agentId}`;localStorage.setItem(key,d.text);setDrafts(current=>({...current,[key]:d.text}));};window.addEventListener('nightshift:compose',receive);return()=>window.removeEventListener('nightshift:compose',receive);},[projectId]);
  const decisions = snap.decisions.filter((d) => d.status === "approved" && (d.projectId === projectId || d.projectId === null));
  const isThisAgentWorking = busy && (!workingAgentId || workingAgentId === agentId);
  const {scrollRef,onScroll,unseen,jumpToLatest}=useChatScroll(`${projectId}:${agentId}`,`${messages.at(-1)?.id??''}:${isThisAgentWorking?runtimeText:''}:${isThisAgentWorking}`);
  useLayoutEffect(()=>{const input=inputRef.current;if(input){input.style.height='auto';input.style.height=Math.min(180,Math.max(84,input.scrollHeight))+'px';}},[text,agentId]);
  const send = () => {
    if (!text.trim() || busy) return;
    jumpToLatest();
    void actions.sendMessage(agentId, text.trim(), agentId === "aki" ? mode : "discuss").catch(error=>toast.error(error.message)); setText("");
  };
  const team = () => {
    if (!text.trim() || busy) return;
    const brief = text.trim(); setText("");
    if (composeMenu.current) composeMenu.current.open = false;
    window.dispatchEvent(new Event("nightshift:team"));
    void actions.startTeam(brief).catch((error) => toast.error(String(error.message)));
  };
  return <div className={`desk-layout ${rightOpen && settings.panelDocked ? "inspector-docked" : ""}`}>
    <section ref={pageRef} className="conversation-pane" data-agent={agentId}>
      <div className="conversation-heading">
        <details className="popover-menu conversation-tools"><summary className="consult-trigger">Tools <ChevronDown size={13}/></summary><div className="menu-surface right-0 w-[230px]">{agentId==='reina'&&<ArtbookDialog/>}<ConsultChat agentId={agentId} onAsk={setText}/>{["aki","hana","nagi","reina"].includes(agentId)&&<button type="button" disabled={busy||!text.trim()} onClick={()=>{const brief=text.trim().replace(/^\/(?:task|team)\s+/i,'');setText('');void actions.startTeam(brief,agentId,true).catch(error=>toast.error(error.message));}}>Have a specialist draft this</button>}{['aki','hana','nagi','reina'].includes(agentId)&&<ResearchDialog agentId={agentId} draft={text}/>}</div></details><span className="conversation-status"><span className={busy ? "activity-dot" : "status-dot"} />{busy ? "Studio is working" : "Here with you"}</span>
      </div>
      <div className="agent-masthead"><span className="paper-folio">{String(["aki","hana","nagi","reina"].indexOf(agentId)+1).padStart(2,"0")} / AFTER HOURS</span><div className="masthead-line"><h2>{agent.name}</h2><details ref={crewMenu} className="popover-menu"><summary className="agent-switcher" aria-label="Choose agent" title="Choose another studio member"><ChevronDown size={19}/></summary>
          <div className="menu-surface left-0 max-h-[65vh] w-[270px] overflow-y-auto"><p className="menu-title">Who are we talking to?</p>{AGENTS.map((a) => <button key={a.id} className={a.id === agentId ? "bg-selected" : ""} aria-pressed={a.id === agentId} onClick={() => { actions.updateSettings({ selectedAgentId: a.id }); setMode("discuss"); if (crewMenu.current) crewMenu.current.open = false; }}><span className="agent-initial h-8 w-8 text-xs">{a.initial}</span><span className="text-left"><span className="block font-bold">{a.name}</span><span className="block text-xs font-normal text-muted-foreground">{a.role}</span></span></button>)}</div>
        </details><span className="agent-tagline">{agentId==="hana"?"Keep the thread.":agentId==="nagi"?"Find the fun.":agentId==="reina"?"Make it matter.":"Make it work."}</span><span className="reaction-slot"><AgentReaction agentId={agentId}/></span></div></div>
      <div ref={scrollRef} className="message-scroll" onScroll={onScroll} aria-label={`${agent.name} conversation`}>
        <div className="conversation-column">
          {messages.length === 0 && <div className="desk-welcome"><p className="eyebrow">{project?.name}</p><h2>{agentId === "aki" ? <>A little spark.<br/><em>A place to start.</em></> : agentId === "hana" ? <>A thought worth<br/><em>keeping.</em></> : agentId === "nagi" ? <>Let’s break it.<br/><em>On purpose.</em></> : agentId === "reina" ? <>Make it mean<br/><em>something.</em></> : <>A little time<br/>with {agent.name}.</>}</h2><p>{agentId === "aki" ? "Bring an idea, a stubborn bug, or one small thing to make better. We'll find a place to start." : agentId === "hana" ? "Drop a thought here, or keep it in the notebook. Hana helps turn scattered suggestions into a clear next step." : `${agent.description} Talk it through here, or ask Aki to bring the crew together.`}</p><button className="welcome-prompt" onClick={() => setText(agentId === "aki" ? ((WORKFLOWS as Record<string,{brief:string}>)[project?.projectType??'general']??WORKFLOWS.general).brief : `What should we focus on first for ${project?.name}?`)}>Find a good first step<ArrowUpRight className="h-4 w-4" /></button></div>}
          {messages.map((message) => <div key={message.id} className={`message-row ${message.role === "user" ? "from-user" : ""}`}><div className={`message-bubble ${message.role === "user" ? "user-message" : message.role === "system" ? "system-message" : "agent-message"}`}><span className="message-speaker">{message.role === "user" ? "You" : message.role === "system" ? "Studio" : agent.name}</span><ChatText text={message.text}/>{message.taskRoomId&&<button className="btn btn-ghost mt-2 text-xs" onClick={()=>window.dispatchEvent(new CustomEvent("nightshift:team",{detail:message.taskRoomId}))}>View specialist work</button>}{message.taskId&&message.artifactId&&<ArtifactViewer taskId={message.taskId} artifactId={message.artifactId}/>}{agentId==="nagi"&&message.role==="agent"&&<NagiIdea message={message}/>}{agentId==="hana"&&message.role==="agent"&&<HanaDraft message={message}/>}{agentId==='reina'&&message.role==='agent'&&<ReinaDraft message={message}/>}{message.researchNoteId&&snap.notes.find(n=>n.id===message.researchNoteId)&&<ResearchCard note={snap.notes.find(n=>n.id===message.researchNoteId)!}/>}<span className="message-time">{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{message.mode === "implement" ? " · Project task" : ""}</span></div></div>)}
          {isThisAgentWorking && <div className="message-row"><div className="message-bubble agent-message live-message"><p className="mb-2 flex items-center gap-2 text-xs font-bold text-primary"><span className="activity-dot" />{runtimeActivity || `${agent.name} is thinking…`}</p><ChatText text={runtimeText}/><button className="btn btn-ghost mt-3 text-xs" onClick={() => void actions.stopWork()}><Square className="h-3 w-3" />Stop</button></div></div>}
        </div>
      </div>
      {unseen&&<button type="button" className="chat-jump-latest btn" onClick={jumpToLatest}>Jump to latest ↓</button>}
      <form className="composer-wrap" onSubmit={(event) => { event.preventDefault(); send(); }}>
        <div className="composer"><textarea ref={inputRef} aria-label={`Message ${agent.name}`} rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={`Write to ${agent.name}…`} onKeyDown={(event) => composerKeyDown(event, send)} />
          <div className="composer-footer"><div className="flex items-center gap-1.5">{agentId === "aki" && <select aria-label="Mode" className="mode-select" value={mode} disabled={busy} onChange={(e) => setMode(e.target.value as "discuss" | "implement")}><option value="discuss">Discuss</option><option value="implement">Implement</option></select>}
            <details ref={composeMenu} className="popover-menu"><summary className="icon-button" aria-label="Conversation actions" title="Conversation actions"><MoreHorizontal className="h-4 w-4" /></summary><div className="menu-surface left-0 w-[240px]"><button type="button" disabled={busy || !text.trim()} onClick={team}><Users className="h-4 w-4" />Bring this to the team</button><p className="menu-note">Aki leads a short specialist discussion in the Team room.</p></div></details>
          </div><span className="composer-hint">Enter to send · Shift + Enter for a new line</span><button className="send-button" disabled={!text.trim() || busy} aria-label="Send message"><Send className="h-4 w-4" /></button></div>
        </div>
        <p className="composer-footnote">{project?.name} · A little room for the next good idea.</p>
        {mode === "implement" && agentId === "aki" && <p className="mt-2 text-center text-xs text-peach">Aki can change the selected project. You'll confirm before the task starts.</p>}
      </form>
    </section>
    {rightOpen && <FloatingPanel title="Project context" onClose={() => actions.updateSettings({ rightPanelOpen: false })}>
      <div className="space-y-5"><div><label className="eyebrow" htmlFor="project-goal">Current goal</label><textarea id="project-goal" className="field mt-2 text-sm" rows={2} defaultValue={project?.currentGoal} key={`g${projectId}`} onBlur={(e) => projectId && actions.updateProject(projectId, { currentGoal: e.target.value })} /><label className="eyebrow mt-4 block" htmlFor="project-blockers">Blockers</label><textarea id="project-blockers" className="field mt-2 text-sm" rows={2} defaultValue={project?.blockers} key={`b${projectId}`} onBlur={(e) => projectId && actions.updateProject(projectId, { blockers: e.target.value })} /></div>
        <div><p className="eyebrow mb-2">Tasks & results</p>{tasks.length === 0 ? <p className="text-sm text-muted-foreground">A quiet desk. Briefs from the notebook will appear here.</p> : <ul className="space-y-2">{tasks.map((t) => <li key={t.id}><button className="task-card" onClick={() => setTask(t)}><span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">{t.status === "queued" ? <Clock className="h-3 w-3 text-peach" /> : t.status === "done" ? <CheckCircle2 className="h-3 w-3 text-sage" /> : <Square className="h-3 w-3" />}{t.status}</span><span className="text-sm font-bold">{t.title}</span></button></li>)}</ul>}</div>
        <div><p className="eyebrow mb-2">Approved direction</p><ul className="space-y-2 text-sm">{decisions.map((d) => <li key={d.id} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" />{d.title}</li>)}{decisions.length === 0 && <li className="text-muted-foreground">No directions approved yet.</li>}</ul></div>
      </div>
    </FloatingPanel>}
    <Dialog open={!!task} onOpenChange={(open) => !open && setTask(null)}><DialogContent>{task && (() => { const t = snap.tasks.find((x) => x.id === task.id) ?? task; return <TaskDetails task={t} />; })()}</DialogContent></Dialog>
  </div>;
}
