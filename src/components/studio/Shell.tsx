import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookOpen, Inbox, Library, Brain, Settings as Cog, ScrollText, Coffee, PanelRight, Plus, Pencil, Archive, Menu, X, Circle, MoreHorizontal, Users, Palette, ChevronDown, Moon } from "lucide-react";
import { toast } from "sonner";
import { useStudio } from "@/lib/studio/store";
import { AGENTS, PROJECT_TYPES } from "@/lib/studio/model";
import { THEMES, themeById } from "@/lib/studio/themes";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export type View = "atlas" | "desk" | "notebook" | "team" | "inbox" | "bible" | "assets" | "memory" | "settings";
const NAV: { id: View; label: string; icon: typeof Coffee }[] = [
  { id: "desk", label: "Aki's desk", icon: Coffee },
  { id: "notebook", label: "Studio notebook", icon: BookOpen },
  { id: "team", label: "Studio Room", icon: Users },
  { id: "assets", label: "Project library", icon: Library },
];
const MORE: { id: View; label: string; icon: typeof Coffee }[] = [
  { id: "inbox", label: "Needs you", icon: Inbox },
  { id: "bible", label: "Project bible", icon: ScrollText },
  { id: "memory", label: "Memory", icon: Brain },
];

export function SaveBadge() {
  const { save, actions } = useStudio();
  if (save === "failed") return <button className="save-badge text-destructive" onClick={() => actions.retryFailed()} title="Some changes need to be saved again."><Circle className="h-1.5 w-1.5 fill-current" />Save failed · retry</button>;
  return <span className="save-badge" aria-live="polite"><Circle className={`h-1.5 w-1.5 fill-current ${save === "saving" ? "text-peach" : "text-sage"}`} />{save === "saving" ? "Saving…" : "Saved on this device"}</span>;
}

function NavInk() {
  return <svg className="nav-ink" viewBox="0 0 220 48" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M207 12C181 1 82 1 35 7C-5 12 1 38 42 42C94 49 191 44 211 33C225 25 217 11 199 7" /></svg>;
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
  const [navOpen, setNavOpen] = useState(false);
  const [rosterOpen, setRosterOpen] = useState(false);
  const themeMenu = useRef<HTMLDetailsElement>(null);
  const inboxCount = snap.reviews.filter((r) => r.status === "completed" && !r.keptAsIdea && (r.projectId === projectId || r.projectId === null) && !snap.proposals.some((p) => p.reviewId === r.id && p.status === "sent")).length + snap.proposals.filter((p) => p.projectId === projectId && p.status === "draft").length + snap.decisions.filter((d) => d.status === "proposed" && (d.projectId === projectId || d.projectId === null)).length;
  const currentTheme = themeById(settings.theme);
  useEffect(() => { document.documentElement.dataset.theme = currentTheme.id; document.documentElement.dataset.motion = settings.reducedMotion ? "reduced" : "full"; }, [currentTheme.id, settings.reducedMotion]);
  useEffect(() => { document.documentElement.dataset.focus = settings.focusMode ? "on" : "off"; }, [settings.focusMode]);
  useEffect(() => { const openTeam = () => setView("team"); window.addEventListener("nightshift:team", openTeam); return () => window.removeEventListener("nightshift:team", openTeam); }, []);
  useEffect(()=>{const openAgent=()=>setView('desk'),openNotebook=(event:Event)=>{setNotebookTarget((event as CustomEvent<string>).detail);setView('notebook');};window.addEventListener('nightshift:notebook',openNotebook);window.addEventListener('nightshift:agent',openAgent);return()=>{window.removeEventListener('nightshift:agent',openAgent);window.removeEventListener('nightshift:notebook',openNotebook);};},[]);
  const go = (next: View) => { setView(next); setNavOpen(false); };
  if (!ready) return <div className="grid min-h-screen place-items-center text-muted-foreground"><div className="text-center"><Moon className="mx-auto mb-3 h-7 w-7 text-primary" /><p>Opening the studio…</p></div></div>;
  const rightOpen = settings.rightPanelOpen;
  const artId = view === "notebook" ? "hana" : view === "team" ? "aki" : settings.selectedAgentId ?? "aki";
  const title = [...NAV, ...MORE, {id:"atlas",label:"Feature Atlas"}, { id: "settings", label: "Settings & status" }].find((item) => item.id === view)?.label;
  const sidebar = <nav aria-label="Studio" className="studio-navigation">
    <div className="flex items-center gap-2.5 px-2"><span className="studio-mark"><Moon className="h-5 w-5" /></span><div><p className="font-display text-base font-bold leading-tight">Nightshift</p><p className="text-xs text-muted-foreground">A little room for big ideas</p></div><button className="icon-button mobile-only ml-auto" onClick={() => setNavOpen(false)} aria-label="Close menu"><X className="h-4 w-4" /></button></div>
    <div className="agent-bookmarks department-spine" role="group" aria-label="Departments"><p className="sidebar-label">Departments</p>{['aki','hana','nagi','reina'].map(id=>{const a=AGENTS.find(a=>a.id===id)!;return <button key={id} className={`agent-bookmark ${view==='desk'&&settings.selectedAgentId===id?'is-active':''}`} aria-label={`Talk to ${a.name}`} aria-pressed={view==='desk'&&settings.selectedAgentId===id} onClick={()=>{actions.updateSettings({selectedAgentId:id});go('desk');}}><span>{a.name}</span><small>{{aki:"Engineering",hana:"Design",nagi:"Critique",reina:"Creative"}[id]}</small></button>;})}</div>
    <p className="sidebar-label studio-chapters">Workspace</p>
    <ul className="chapter-navigation">{NAV.map((item, index) => <li key={item.id}><button className={`nav-item ${view === item.id || (view==='atlas'&&item.id==='notebook') ? "is-selected" : ""}`} aria-label={item.label} aria-current={view === item.id ? "page" : undefined} onClick={() => go(item.id)}><NavInk /><span className="chapter-number">{String(index + 1).padStart(2, '0')}</span><span>{item.id === 'desk' ? 'Desk' : item.id === 'notebook' ? 'Notebook' : item.label}</span>{item.id === 'team' && busy && <span className="activity-dot ml-auto" />}</button></li>)}</ul>
    <details className="sidebar-more" open={MORE.some((item) => item.id === view) || undefined}><summary className="nav-item"><MoreHorizontal className="h-[18px] w-[18px]" />More<ChevronDown className="ml-auto h-3.5 w-3.5" /></summary><div className="mt-1 space-y-1">{MORE.map((item) => <button key={item.id} className={`nav-item ${view === item.id ? "is-selected" : ""}`} aria-current={view === item.id ? "page" : undefined} onClick={() => go(item.id)}><NavInk /><item.icon className="h-4 w-4" />{item.label}{item.id === "inbox" && inboxCount > 0 && <span className="count-badge ml-auto">{inboxCount}</span>}</button>)}<button className="nav-item" onClick={() => setRosterOpen(true)}><Users className="h-4 w-4" />Meet the studio</button></div></details>
    <div className="mt-auto space-y-3 pt-6"><button aria-label="Settings & status" className={`nav-item ${view === "settings" ? "is-selected" : ""}`} onClick={() => go("settings")} aria-current={view === "settings" ? "page" : undefined}><NavInk /><Cog className="h-[18px] w-[18px]" />Settings</button><div className="px-3"><SaveBadge /></div></div>
  </nav>;
  return <div onClickCapture={event=>rememberNavigationOrigin(event.target,event.detail>0?{x:event.clientX,y:event.clientY}:undefined)} onKeyDownCapture={event=>{if(event.key==='Enter'||event.key===' ')rememberNavigationOrigin(event.target);}} className={`studio-shell headquarters-shell ${rightOpen && view === "desk" ? "has-inspector" : ""}`}>
    <aside className="studio-sidebar hidden md:block">{sidebar}</aside>
    {navOpen && <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-label="Studio navigation" aria-modal="true" onKeyDown={(e) => e.key === "Escape" && setNavOpen(false)}><button className="absolute inset-0 bg-background/80" aria-label="Close menu" onClick={() => setNavOpen(false)} /><aside className="studio-sidebar relative h-full">{sidebar}</aside></div>}
    <div className="studio-main">
      <header className="studio-header"><button className="icon-button mobile-only" onClick={() => setNavOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button><ProjectSwitcher /><h1 className="view-title">{view==='desk'?'':title}</h1>{inboxCount > 0 && view !== "inbox" && <button className="attention-pill" onClick={() => go("inbox")}><span className="h-1.5 w-1.5 rounded-full bg-peach" />{inboxCount} needs you</button>}<UsageBadge/><div className="ml-auto flex items-center gap-2">
        <button className="icon-button" aria-label="Focus mode" aria-pressed={settings.focusMode ?? false} title="Focus mode · fewer decorations" onClick={() => actions.updateSettings({ focusMode: !settings.focusMode })}><Coffee className="h-4 w-4" /></button>
        <details ref={themeMenu} className="popover-menu"><summary className="icon-button theme-trigger" aria-label="Choose theme" title={`Theme: ${currentTheme.name}`}><Palette className="h-4 w-4" /><span className="theme-dot" style={{ background: currentTheme.accent }} /></summary><div className="menu-surface right-0 w-[240px]"><p className="menu-title">A different kind of afterhours</p>{THEMES.map((theme) => <button key={theme.id} aria-pressed={currentTheme.id === theme.id} className={currentTheme.id === theme.id ? "bg-selected" : ""} onClick={() => { actions.updateSettings({ theme: theme.id }); if (themeMenu.current) themeMenu.current.open = false; }}><span className="theme-swatch" style={{ background: theme.canvas, borderColor: theme.accent }} /><span className="flex-1 text-left">{theme.name}</span>{currentTheme.id === theme.id && <Circle className="h-2 w-2 fill-primary text-primary" />}</button>)}</div></details>
        {(view === "desk" || view === "notebook") && <button className={`icon-button ${view === "notebook" ? "review-panel-toggle" : ""} ${rightOpen ? "bg-selected text-primary" : ""}`} onClick={() => actions.updateSettings({ rightPanelOpen: !rightOpen })} aria-pressed={rightOpen} aria-label={rightOpen ? "Hide side panel" : "Show side panel"} title={view === "notebook" ? "Hana's review & suggestions" : "Project context"}><PanelRight className="h-4 w-4" />{view === "notebook" && <span>Hana's review</span>}</button>}
      </div></header>
      {loadError && <p role="alert" className="bg-destructive/20 px-6 py-2 text-sm">Could not open local storage ({loadError}). Export a backup before closing.</p>}
      <main className={`studio-content view-${view}`}>
        {!settings.hideArtwork && ["desk", "team", "notebook"].includes(view) && <AgentArtwork key={artId} agentId={artId} />}
        <div ref={viewRef} className="studio-page relative z-[1] h-full min-h-0">{!projectId && !["settings", "memory"].includes(view) ? <div className="grid h-full place-items-center p-8 text-center"><div><p className="font-display text-2xl">A fresh page.</p><p className="mt-2 text-sm text-muted-foreground">Create a project from the project menu to settle in.</p></div></div> : view === "desk" ? <Desk rightOpen={rightOpen} /> : view === "team" ? <TeamView /> : view === "atlas" ? <FeatureAtlas initialNoteId={atlasTarget} /> : view === "notebook" ? <Notebook rightOpen={rightOpen} initialNoteId={notebookTarget} /> : view === "inbox" ? <InboxView go={setView} /> : view === "bible" ? <BibleView /> : view === "assets" ? <AssetsView /> : view === "memory" ? <MemoryView /> : <SettingsView />}</div>
      </main>
    </div>
    <Dialog open={rosterOpen} onOpenChange={setRosterOpen}><DialogContent><DialogHeader><DialogTitle>Your studio crew</DialogTitle><DialogDescription>Different specialties. One shared project direction.</DialogDescription></DialogHeader><div className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto">{AGENTS.map((a) => <button key={a.id} className="roster-card" onClick={() => { setRosterOpen(false); setAgent(a.id); }}><span className="agent-initial">{a.initial}</span><span><span className="block font-bold">{a.name}</span><span className="text-xs text-muted-foreground">{a.role}</span></span></button>)}</div></DialogContent></Dialog>
    <AgentDialog agentId={agent} onClose={() => setAgent(null)} go={(next) => { go(next); setAgent(null); }} />
  </div>;
}
