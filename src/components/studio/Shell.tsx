import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Plus, Pencil, Archive, Circle, MoreHorizontal, Moon } from "lucide-react";
import { toast } from "sonner";
import { useStudio } from "@/lib/studio/store";
import { AGENTS, PROJECT_TYPES } from "@/lib/studio/model";
import { themeById } from "@/lib/studio/themes";
import { Desk } from "./Desk";
import { FeatureAtlas } from "./FeatureAtlas";
import { turnPage, revealSections, sweepPage } from "@/lib/studio/motion";
import { TeamView } from "./TeamView";
import { AgentArtwork } from "./AgentArtwork";
import { Notebook } from "./Notebook";
import { InboxView, BibleView, AssetsView, AgentDialog } from "./Views";
import { MemoryView } from "./MemoryView";
import { SettingsView } from "./SettingsView";
import { UsageBadge } from "./UsageBadge";
import { StudioMenu } from "./StudioMenu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export type View = "atlas" | "desk" | "notebook" | "team" | "inbox" | "bible" | "assets" | "memory" | "settings";
const NAV: { id: View; label: string }[] = [
  { id: "desk", label: "Aki's desk" },
  { id: "notebook", label: "Studio notebook" },
  { id: "team", label: "Studio Room" },
  { id: "assets", label: "Project library" },
];
const MORE: { id: View; label: string }[] = [
  { id: "inbox", label: "Needs you" },
  { id: "bible", label: "Project bible" },
  { id: "memory", label: "Memory" },
];

export function SaveBadge() {
  const { save, actions } = useStudio();
  if (save === "failed") return <button className="save-badge text-destructive" onClick={() => actions.retryFailed()} title="Some changes need to be saved again."><Circle className="h-1.5 w-1.5 fill-current" />Save failed · retry</button>;
  return <span className="save-badge" aria-live="polite"><Circle className={`h-1.5 w-1.5 fill-current ${save === "saving" ? "text-peach" : "text-sage"}`} />{save === "saving" ? "Saving…" : "Saved on this device"}</span>;
}

function ProjectSwitcher() {
  const { snap, projectId, project, actions, busy } = useStudio();
  const [dlg, setDlg] = useState<null | "new" | "rename">(null);
  const [name, setName] = useState("");
  const [folder, setFolder] = useState("");
  const [projectType,setProjectType]=useState("general");
  const menu = useRef<HTMLDetailsElement>(null);
  const active = snap.projects.filter((p) => p.status === "active");
  const archived = snap.projects.filter((p) => p.status === "archived");
  const closeMenu = () => { if (menu.current) menu.current.open = false; };
  const archive = () => {
    if (!project) return;
    const id = project.id; actions.updateProject(id, { status: "archived" }); closeMenu();
    toast(`Archived “${project.name}”`, { action: { label: "Undo", onClick: () => { actions.updateProject(id, { status: "active" }); actions.selectProject(id); } } });
  };
  return <div className="project-switcher">
    <label className="sidebar-label" htmlFor="proj">Your project</label>
    <div className="flex min-w-0 items-center gap-1">
      <select id="proj" className="project-select" disabled={busy} title={busy ? "Finish or stop the current task before switching projects" : "Switch project"} value={projectId ?? ""} onChange={(e) => actions.selectProject(e.target.value)}>
        {active.length === 0 && <option value="">No active projects</option>}{active.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <details ref={menu} className="popover-menu shrink-0">
        <summary className="icon-button" aria-label="Project actions" title="Project actions"><MoreHorizontal className="h-4 w-4" /></summary>
        <div className="menu-surface left-0">
          <button disabled={busy} onClick={() => { setName(""); setFolder(""); setProjectType("general"); setDlg("new"); closeMenu(); }}><Plus className="h-4 w-4" />New project</button>
          <button disabled={busy || !project} onClick={() => { setName(project?.name ?? ""); setFolder(project?.folderPath ?? ""); setProjectType(project?.projectType??"general"); setDlg("rename"); closeMenu(); }}><Pencil className="h-4 w-4" />Edit project & folder</button>
          <button disabled={busy || !project} onClick={archive}><Archive className="h-4 w-4" />Archive project</button>
          {archived.length > 0 && <div className="menu-subsection"><p>Restore project</p>{archived.map((p) => <button disabled={busy} key={p.id} onClick={() => { actions.updateProject(p.id, { status: "active" }); actions.selectProject(p.id); closeMenu(); }}>{p.name}</button>)}</div>}
        </div>
      </details>
    </div>
    <Dialog open={dlg !== null} onOpenChange={(open) => !open && setDlg(null)}><DialogContent>
      <DialogHeader><DialogTitle>{dlg === "new" ? "New project" : "Edit project"}</DialogTitle><DialogDescription>A separate home for this project's conversations, notes and assets.</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (dlg === "new") actions.createProject(name, folder, projectType); else if (project) actions.updateProject(project.id, { name: name.trim() || project.name, folderPath: folder,projectType }); setDlg(null); }}>
        <label className="block text-sm font-bold">Name<input autoFocus className="field mt-1.5" value={name} onChange={(e) => setName(e.target.value)} placeholder="Something worth making" /></label>
        <label className="block text-sm font-bold">Project type<select className="field mt-1.5" aria-label="Project type" value={projectType} onChange={e=>setProjectType(e.target.value)}>{PROJECT_TYPES.map(type=><option key={type.id} value={type.id}>{type.label}</option>)}</select></label>
        <label className="block text-sm font-bold">Project folder<input className="field mt-1.5" value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="Choose a project folder" />
          <button type="button" className="btn mt-2" onClick={async () => { try { const selected = await window.nightshift.pickFolder(); if (selected) setFolder(selected); } catch (error) { toast.error(String((error as Error).message)); } }}>Browse folders…</button>
          <span className="mt-2 block text-xs font-normal text-muted-foreground">Browse grants project access. A typed or imported path needs to be chosen once before tools can use it.</span>
        </label>
        <div className="flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={() => setDlg(null)}>Cancel</button><button className="btn btn-primary">{dlg === "new" ? "Create" : "Save"}</button></div>
      </form>
    </DialogContent></Dialog>
  </div>;
}

export function Shell() {
  const { snap, settings, projectId, actions, ready, loadError, busy } = useStudio();
  const [view, setView] = useState<View>("desk");
  const [teamTarget,setTeamTarget]=useState<string>();
  const viewRef = useRef<HTMLDivElement>(null);
  const firstPage = useRef(true);
  const navigationOrigin = useRef<{x:number;y:number;at:number} | undefined>(undefined);
  const rememberNavigationOrigin = (target: EventTarget | null, point?: {x:number;y:number}) => {
    const control = target instanceof Element ? target.closest('button, summary, a, select') : null;
    if (!control) return;
    const rect = control.getBoundingClientRect();
    navigationOrigin.current = {x:point?.x??rect.left + rect.width / 2,y:point?.y??rect.top + rect.height / 2,at:Date.now()};
  };
  useLayoutEffect(() => {
    if(!ready)return;
    const cancel = view !== "desk" ? turnPage(viewRef.current) : undefined;
    const stopSweep = firstPage.current ? undefined : sweepPage(navigationOrigin.current && Date.now()-navigationOrigin.current.at < 1000 ? navigationOrigin.current : undefined);
    firstPage.current = false;
    const stopReveal = revealSections(viewRef.current);
    return () => { cancel?.(); stopSweep?.(); stopReveal(); };
  }, [view, projectId, settings.selectedAgentId, ready]);
  useEffect(() => {
    const outside = (event: PointerEvent) => document.querySelectorAll<HTMLDetailsElement>('details.popover-menu[open]').forEach(menu => { if (!menu.contains(event.target as Node)) menu.open = false; });
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') document.querySelectorAll<HTMLDetailsElement>('details.popover-menu[open]').forEach(menu => { menu.open = false; }); };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, []);
  const [agent, setAgent] = useState<string | null>(null);
  const [notebookTarget,setNotebookTarget]=useState<string>();
  const [atlasTarget,setAtlasTarget]=useState<string>();
  useEffect(()=>{const open=(event:Event)=>{setAtlasTarget((event as CustomEvent<string>).detail);setView("atlas");};window.addEventListener("nightshift:atlas",open);return()=>window.removeEventListener("nightshift:atlas",open);},[]);

  const [rosterOpen, setRosterOpen] = useState(false);

  const inboxCount = snap.reviews.filter((r) => r.status === "completed" && !r.keptAsIdea && (r.projectId === projectId || r.projectId === null) && !snap.proposals.some((p) => p.reviewId === r.id && p.status === "sent")).length + snap.proposals.filter((p) => p.projectId === projectId && p.status === "draft").length + snap.decisions.filter((d) => d.status === "proposed" && (d.projectId === projectId || d.projectId === null)).length;
  const currentTheme = themeById(settings.theme);
  useEffect(() => { document.documentElement.dataset.theme = currentTheme.id; document.documentElement.dataset.motion = settings.reducedMotion ? "reduced" : "full"; }, [currentTheme.id, settings.reducedMotion]);
  useEffect(() => { document.documentElement.dataset.focus = settings.focusMode ? "on" : "off"; }, [settings.focusMode]);
  useEffect(() => { const openTeam = (event:Event) => {setTeamTarget((event as CustomEvent<string>).detail||undefined);setView("team");}; window.addEventListener("nightshift:team", openTeam); return () => window.removeEventListener("nightshift:team", openTeam); }, []);
  useEffect(()=>{const openAgent=()=>setView('desk'),openNotebook=(event:Event)=>{setNotebookTarget((event as CustomEvent<string>).detail);setView('notebook');};window.addEventListener('nightshift:notebook',openNotebook);window.addEventListener('nightshift:agent',openAgent);return()=>{window.removeEventListener('nightshift:agent',openAgent);window.removeEventListener('nightshift:notebook',openNotebook);};},[]);
  const go = (next: View) => { setView(next); };
  const openUsage = () => { const details=document.querySelector<HTMLDetailsElement>('.usage-badge');if(details){details.open=true;details.querySelector<HTMLElement>('summary')?.focus({preventScroll:true});} };
  if (!ready) return <div className="grid min-h-screen place-items-center text-muted-foreground"><div className="text-center"><Moon className="mx-auto mb-3 h-7 w-7 text-primary" /><p>Opening the studio…</p></div></div>;
  const rightOpen = settings.rightPanelOpen;
  const artId = view === "notebook" ? "hana" : view === "team" ? "aki" : settings.selectedAgentId ?? "aki";
  const title = [...NAV, ...MORE, {id:"atlas",label:"Feature Atlas"}, { id: "settings", label: "Settings & status" }].find((item) => item.id === view)?.label;
  return <div onClickCapture={event=>rememberNavigationOrigin(event.target,event.detail>0?{x:event.clientX,y:event.clientY}:undefined)} onKeyDownCapture={event=>{if(event.key==='Enter'||event.key===' ')rememberNavigationOrigin(event.target);}} className={`studio-shell headquarters-shell undertow-shell ${rightOpen && view === "desk" ? "has-inspector" : ""}`}>
    <div className="studio-main">
      <header className="studio-header">
        <StudioMenu view={view} navigate={go} inboxCount={inboxCount} openRoster={()=>setRosterOpen(true)} openUsage={openUsage}/>
        <h1 className="undertow-location">{view==='desk'?`${AGENTS.find(a=>a.id===settings.selectedAgentId)?.name??'Aki'} / personal chat`:title}</h1>
        <ProjectSwitcher />
        {inboxCount>0&&view!=='inbox'&&<button className="attention-pill" onClick={()=>go('inbox')}><span className="h-1.5 w-1.5 rounded-full bg-peach"/>{inboxCount} needs you</button>}
        <UsageBadge/><div className="undertow-save"><SaveBadge/></div>
      </header>
      {loadError && <p role="alert" className="bg-destructive/20 px-6 py-2 text-sm">Could not open local storage ({loadError}). Export a backup before closing.</p>}
      <main className={`studio-content view-${view}`}>
        {!settings.hideArtwork && ["desk", "team", "notebook"].includes(view) && <AgentArtwork key={artId} agentId={artId} />}
        <div ref={viewRef} className="studio-page relative z-[1] h-full min-h-0">{!projectId && !["settings", "memory"].includes(view) ? <div className="grid h-full place-items-center p-8 text-center"><div><p className="font-display text-2xl">A fresh page.</p><p className="mt-2 text-sm text-muted-foreground">Create a project from the project menu to settle in.</p></div></div> : view === "desk" ? <Desk rightOpen={rightOpen} /> : view === "team" ? <TeamView initialRoomId={teamTarget}/> : view === "atlas" ? <FeatureAtlas initialNoteId={atlasTarget} /> : view === "notebook" ? <Notebook rightOpen={rightOpen} initialNoteId={notebookTarget} /> : view === "inbox" ? <InboxView go={setView} /> : view === "bible" ? <BibleView /> : view === "assets" ? <AssetsView /> : view === "memory" ? <MemoryView /> : <SettingsView />}</div>
      </main>
    </div>
    <Dialog open={rosterOpen} onOpenChange={setRosterOpen}><DialogContent><DialogHeader><DialogTitle>Your studio crew</DialogTitle><DialogDescription>Different specialties. One shared project direction.</DialogDescription></DialogHeader><div className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto">{AGENTS.map((a) => <button key={a.id} className="roster-card" onClick={() => { setRosterOpen(false); setAgent(a.id); }}><span className="agent-initial">{a.initial}</span><span><span className="block font-bold">{a.name}</span><span className="text-xs text-muted-foreground">{a.role}</span></span></button>)}</div></DialogContent></Dialog>
    <AgentDialog agentId={agent} onClose={() => setAgent(null)} go={(next) => { go(next); setAgent(null); }} />
  </div>;
}
