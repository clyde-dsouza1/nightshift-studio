import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { nagiIdea } from './nagi';
import {
  AGENTS,
  applyReviewResult,
  agentReadableNotes,
  contentChanged,
  draftProposal,
  emptySnapshot,
  localRulesReview,
  mergeSnapshots,
  sendProposal as sendProposalPure,
  snapshotVersion,
  uid,
  type Asset,
  type Decision,
  type ID,
  type Message,
  type Note,
  type Project,
  type Proposal,
  type Provenance,
  type Review,
  type Settings,
  type Snapshot,
  type StoreName,
  type Task,
} from "./model";
import { createIndexedDbAdapter, createMemoryAdapter, type StorageAdapter } from "./repo";

export type SaveState = "idle" | "saving" | "saved" | "failed";

const defaultSettings = (): Settings => ({ id: "settings", lastProjectId: null, hideArtwork: false, rightPanelOpen: false, seeded: false, uiVersion: 3, theme: "reload", selectedAgentId: "aki", provider: "codex", autoRoute: false, panelDocked: true, updatedAt: Date.now() });

export function seedSample(now = Date.now()): Partial<Snapshot> {
  const pid = "proj_sample_lantern";
  const n1: Note = {
    id: "note_sample_shared", title: "Sample: a research workspace", body: "Collect research, compare ideas and publish one useful brief. Keep observations separate from assumptions.\n\nDone when: the brief has clear evidence, open questions and an editable next step.",
    checklist: [{ id: "c1", text: "Define the question", done: true }, { id: "c2", text: "Compare three useful sources", done: false }],
    audience: "shared", scope: "project", projectId: pid, lifecycle: "shared-suggestion", pinned: true, archived: false,
    links: [], version: 1, everShared: true, sample: true, createdAt: now, updatedAt: now,
  };
  const n2: Note = {
    id: "note_sample_private", title: "Sample: private scribbles", body: "Private notes stay with you. Agents never read this unless you change it to Shared.",
    checklist: [], audience: "private", scope: "project", projectId: pid, lifecycle: "draft", pinned: false, archived: false, links: [], version: 1, everShared: false, sample: true, createdAt: now, updatedAt: now,
  };
  const n3: Note = {
    id: "note_sample_studio", title: "Sample: studio tone", body: "Across our projects: make the purpose clear, show evidence, respect the reader's time, and leave room for original ideas.",
    checklist: [], audience: "shared", scope: "studio", projectId: null, lifecycle: "approved-direction", pinned: false, archived: false, links: [], version: 1, everShared: true, sample: true, createdAt: now, updatedAt: now,
  };
  const project: Project = { id: pid, name: "Sample: Open Studio", projectType:"general", folderPath: "", status: "active", currentGoal: "Turn one question into a useful, source-linked brief.", blockers: "Sample project — choose a real folder with Browse before using project tools.", sample: true, createdAt: now, updatedAt: now };
  const decision: Decision = { id: "dec_sample_1", projectId: pid, title: "Sample: separate evidence from assumptions", reason: "Supports the studio preference for clarity and useful evidence.", status: "approved", sourceNoteId: n3.id, sourceVersion: 1, createdAt: now, updatedAt: now };
  return {
    projects: [project],
    notes: [n1, n2, n3],
    noteVersions: [snapshotVersion(n1, now), snapshotVersion(n2, now), snapshotVersion(n3, now)],
    decisions: [decision],
    assets: [],
    events: [{ id: uid("ev"), projectId: null, type: "sample.seeded", summary: "Sample data added once (labeled “Sample:”).", provenance: "sample", createdAt: now }],
  };
}

function useStudioState(adapterFactory: () => StorageAdapter) {
  const [snap, setSnap] = useState<Snapshot>(emptySnapshot);
  const ref = useRef(snap);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [save, setSave] = useState<SaveState>("idle");
  const [busy, setBusy] = useState(false);
  const [workingAgentId, setWorkingAgentId] = useState<string | null>(null);
  const [runtimeText, setRuntimeText] = useState('');
  const [runtimeActivity, setRuntimeActivity] = useState('');
  const [runtimeSpeakerId,setRuntimeSpeakerId]=useState<string|null>(null);
  const [failed, setFailed] = useState<{ store: StoreName; rec: { id: string } }[]>([]);
  const pending = useRef(0);
  const adapter = useRef<StorageAdapter | null>(null);
  const reviewTimers = useRef(new Map<ID, ReturnType<typeof setTimeout>>());
  useEffect(() => window.nightshift.onRuntime(event => {
    if(event.type==='group-speaker'){setRuntimeText('');setRuntimeSpeakerId(event.text??null);}
    if(event.type==='delta') setRuntimeText(t=>t+(event.text??''));
    if(event.type==='activity') setRuntimeActivity(event.text??'Working…');
    if(event.type==='ideas-updated' || event.type==='team-updated' || event.type==='assets-updated' || event.type==='review-updated' || event.type==='tasks-updated' || event.type==='notebook-updated' || event.type==='research-updated' || event.type==='artbook-updated') {
      void window.nightshift.load().then((loaded: Snapshot) => commit({ ...ref.current, notes: loaded.notes, noteVersions: loaded.noteVersions, messages: Array.from(new Map([...ref.current.messages,...loaded.messages].map(m=>[m.id,m] as const)).values()), tasks: loaded.tasks, teamRooms: loaded.teamRooms, teamMessages: loaded.teamMessages, assets: loaded.assets, reviews: loaded.reviews }));
    }
  }), []);

  const commit = (s: Snapshot) => {
    ref.current = s;
    setSnap(s);
  };

  const persist = useCallback(async (store: StoreName, rec: { id: string }) => {
    if (!adapter.current) return;
    pending.current++;
    setSave("saving");
    try {
      await adapter.current.put(store, rec);
      pending.current--;
      if (pending.current === 0) setSave((s) => (s === "failed" ? s : "saved"));
    } catch (e) {
      pending.current--;
      console.error("save failed", e);
      setFailed((f) => [...f.filter((x) => !(x.store === store && x.rec.id === rec.id)), { store, rec }]);
      setSave("failed");
    }
  }, []);

  const upsert = useCallback(
    <K extends StoreName>(store: K, rec: Snapshot[K][number]) => {
      const arr = ref.current[store] as { id: string }[];
      const r = rec as unknown as { id: string };
      const i = arr.findIndex((x) => x.id === r.id);
      const next = i >= 0 ? arr.map((x, j) => (j === i ? r : x)) : [...arr, r];
      commit({ ...ref.current, [store]: next });
      void persist(store, r);
    },
    [persist],
  );

  const log = useCallback(
    (type: string, summary: string, projectId: ID | null, provenance: Provenance = "user", refId?: ID) =>
      upsert("events", { id: uid("ev"), type, summary, projectId, provenance, refId, createdAt: Date.now() }),
    [upsert],
  );

  // ---- boot ----
  useEffect(() => {
    let a: StorageAdapter;
    try {
      a = adapterFactory();
    } catch {
      a = createMemoryAdapter();
    }
    adapter.current = a;
    a.loadAll()
      .then(async (loaded) => {
        commit(loaded);
        for (const p of AGENTS) if (!loaded.profiles.some((x) => x.id === p.id)) upsert("profiles", p);
        let settings = loaded.settings[0] ?? defaultSettings();
        if ((settings.uiVersion ?? 0) < 3) {
          settings = { ...defaultSettings(), ...settings, uiVersion: 3, theme: "reload", updatedAt: Date.now() };
          upsert("settings", settings);
        }
        if (!settings.seeded) {
          if (loaded.projects.length === 0) {
            const seed = seedSample();
            for (const [k, v] of Object.entries(seed)) for (const r of v as { id: string }[]) upsert(k as StoreName, r as never);
            settings = { ...settings, lastProjectId: "proj_sample_lantern" };
          }
          settings = { ...settings, seeded: true, updatedAt: Date.now() };
          upsert("settings", settings);
        }
        setReady(true);
      })
      .catch((e) => {
        console.error(e);
        setLoadError(String(e?.message ?? e));
        adapter.current = createMemoryAdapter();
        setReady(true);
      });
    const timers = reviewTimers.current;
    return () => timers.forEach((t) => clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const settings = snap.settings[0] ?? defaultSettings();
  const activeProjects = snap.projects.filter((p) => p.status === "active");
  const projectId = activeProjects.some((p) => p.id === settings.lastProjectId) ? settings.lastProjectId : (activeProjects[0]?.id ?? null);
  const project = snap.projects.find((p) => p.id === projectId) ?? null;

  const getSettings = () => ref.current.settings[0] ?? defaultSettings();
  const updateSettings = (patch: Partial<Settings>) => upsert("settings", { ...getSettings(), ...patch, updatedAt: Date.now() });

  const actions = {
    updateSettings,
    async refresh() {
      const loaded = await window.nightshift.load() as Snapshot;
      commit({ ...ref.current, teamRooms: loaded.teamRooms, teamMessages: loaded.teamMessages, assets: loaded.assets });
    },
    async stopWork() { await window.nightshift.stop(); },
    async requestLiveReview(noteId: string) {
      if (!projectId || busy) return;
      setBusy(true); setWorkingAgentId("hana"); setRuntimeText(""); setRuntimeActivity("Hana is reading your shared note…");
      try { await window.nightshift.reviewNote(projectId, noteId); }
      finally {
        const loaded = await window.nightshift.load() as Snapshot;
        commit({ ...ref.current, reviews: loaded.reviews });
        setBusy(false); setWorkingAgentId(null); setRuntimeText(""); setRuntimeActivity("");
      }
    },
    async startTeam(text: string, headId = 'aki', personal = false) {
      if (!projectId || busy || !text.trim()) return;
      if(!['aki','hana','nagi','reina'].includes(headId))throw Error('Assign specialist work through Aki, Hana, Nagi or Reina.');
      const owner=AGENTS.find(a=>a.id===headId)!;
      setBusy(true); setWorkingAgentId(personal?headId:'team'); setRuntimeText(''); setRuntimeActivity(`${owner.name} is preparing the specialist brief…`);
      try {
        if(personal){const request:Message={id:uid('msg'),projectId,agentId:headId,role:'user',text:'/task '+text,provenance:'user',createdAt:Date.now()};upsert('messages',request);await window.nightshift.put('messages',request);}
        const result=await window.nightshift.studioWork(projectId,text,headId);
        if(personal){const reply:Message={id:uid('msg'),projectId,agentId:headId,role:result.status==='completed'?'agent':'system',text:result.text,provenance:result.status==='completed'?'model':'system',model:result.model,contextSources:result.contextSources,taskId:result.taskId,taskRoomId:result.roomId,artifactId:result.artifactIds?.[0],createdAt:Date.now()};upsert('messages',reply);await window.nightshift.put('messages',reply);}
        return result;
      } catch(error) {
        if(personal)upsert('messages',{id:uid('msg'),projectId,agentId:headId,role:'system',text:`Specialist work could not finish: ${(error as Error).message}`,provenance:'system',createdAt:Date.now()});
        throw error;
      }
      finally {
        const loaded = await window.nightshift.load() as Snapshot;
        commit({ ...ref.current, teamRooms: loaded.teamRooms, teamMessages: loaded.teamMessages,tasks:loaded.tasks,events:loaded.events,messages:loaded.messages });
        setBusy(false); setWorkingAgentId(null); setRuntimeText(""); setRuntimeActivity("");
      }
    },
    async sendGroup(roomId:string|null,text:string) {
      if(!projectId||busy||!text.trim())return;
      setBusy(true);setWorkingAgentId('team');setRuntimeSpeakerId(null);setRuntimeActivity('The room is reading your message…');
      try{return await window.nightshift.groupChat(projectId,roomId,text);}
      finally{const loaded=await window.nightshift.load() as Snapshot;commit({...ref.current,teamRooms:loaded.teamRooms,teamMessages:loaded.teamMessages,tasks:loaded.tasks,events:loaded.events});setBusy(false);setWorkingAgentId(null);setRuntimeText('');setRuntimeActivity('');setRuntimeSpeakerId(null);}
    },
    async commentInRoom(roomId:string,text:string){if(projectId)await window.nightshift.roomComment(projectId,roomId,text);},
    retryFailed: async () => {
      const list = failed;
      setFailed([]);
      setSave("saving");
      for (const f of list) await persist(f.store, f.rec);
      if (pending.current === 0) setSave((s) => s);
    },
    selectProject(id: ID) {
      updateSettings({ lastProjectId: id });
      log("project.selected", `Switched to “${ref.current.projects.find((p) => p.id === id)?.name}”`, id);
    },
    createProject(name: string, folderPath = "", projectType = "general") {
      const now = Date.now();
      const p: Project = { id: uid("proj"), name: name.trim() || "Untitled project", folderPath, projectType, status: "active", currentGoal: "", blockers: "", createdAt: now, updatedAt: now };
      upsert("projects", p);
      updateSettings({ lastProjectId: p.id });
      log("project.created", `Created project “${p.name}”`, p.id);
      return p;
    },
    updateProject(id: ID, patch: Partial<Project>) {
      const p = ref.current.projects.find((x) => x.id === id);
      if (!p) return;
      upsert("projects", { ...p, ...patch, updatedAt: Date.now() });
      if (patch.name && patch.name !== p.name) log("project.renamed", `Renamed “${p.name}” → “${patch.name}”`, id);
      if (patch.status) log(`project.${patch.status === "archived" ? "archived" : "restored"}`, `${patch.status === "archived" ? "Archived" : "Restored"} project “${p.name}”`, id);
      if (patch.currentGoal !== undefined && patch.currentGoal !== p.currentGoal) log("project.goal", `Goal set: ${patch.currentGoal}`, id);
    },
    async researchQuestion(agentId:string,question:string,urls:string[]=[]){
      if(!projectId||busy||!question.trim())return;
      upsert('messages',{id:uid('msg'),projectId,agentId,role:'user',text:'Research: '+question,provenance:'user',createdAt:Date.now()});
      setBusy(true);setWorkingAgentId(agentId);setRuntimeText('');setRuntimeActivity('Starting bounded research…');
      try{const result=await window.nightshift.research(projectId,agentId,question,urls);const loaded=await window.nightshift.load();commit({...ref.current,notes:loaded.notes,noteVersions:loaded.noteVersions,tasks:loaded.tasks});upsert('messages',{id:uid('msg'),projectId,agentId,role:result.status==='completed'?'agent':'system',text:result.status==='completed'?'Research saved to this project. Findings are interpretations to review; suggestions are separate.':result.text,researchNoteId:result.noteId,provenance:'tool',createdAt:Date.now()});}
      catch(error){upsert('messages',{id:uid('msg'),projectId,agentId,role:'system',text:'Research could not start: '+(error as Error).message,provenance:'system',createdAt:Date.now()});}
      finally{setBusy(false);setWorkingAgentId(null);setRuntimeText('');setRuntimeActivity('');}
    },
    async sendMessage(agentId: ID, text: string, mode: "discuss" | "implement" | "chill" | "deep-dive") {
      if (!projectId || busy) return;
      const mention = text.match(/^@([a-z]+)\s+/i);
      if (mention && AGENTS.some(a => a.id === mention[1].toLowerCase())) {
        agentId = mention[1].toLowerCase(); text = text.slice(mention[0].length); updateSettings({ selectedAgentId: agentId });
      }
      if(agentId!=='nagi'&&(mode==='chill'||mode==='deep-dive'))mode='discuss';
      if (/^\/(?:team|task)\s+/i.test(text)) { await actions.startTeam(text.replace(/^\/(?:team|task)\s+/i, ""),agentId,true); return; }
      if(/^\/research\s+/i.test(text)){await actions.researchQuestion(agentId,text.replace(/^\/research\s+/i,''));return;}
      if (!text.trim()) return;
      const now = Date.now();
      const m: Message = { id: uid("msg"), projectId, agentId, role: "user", text, mode, provenance: "user", createdAt: now };
      upsert("messages", m);
      const agent = AGENTS.find((a) => a.id === agentId);
      log("message.sent", `Message to ${agent?.name} (${mode})`, projectId, "user", m.id);
      setBusy(true);setWorkingAgentId(agentId);setRuntimeText('');setRuntimeActivity(`Connecting ${agent?.name ?? "agent"}…`);
      if(mode==='implement')window.dispatchEvent(new Event('nightshift:team'));
      try {
        await window.nightshift.put('messages',m);
        const response=await window.nightshift.run(projectId,agentId,mode,text);
        upsert('messages',response.capturedMessage??{id:uid('msg'),projectId,agentId,mode,contextSources:response.contextSources,artDraft:response.artDraft,notebookDraft:response.notebookDraft,notebookNoteId:response.notebookNoteId,notebookSources:response.notebookSources,notebookIdeas:response.notebookIdeas,role:response.status==='completed'?'agent':'system',provenance:response.status==='completed'?(response.provenance??'model'):'system',model:response.model,createdAt:Date.now(),text:response.status==='completed'?response.text:('Turn stopped. '+response.text)});
      }catch(error){upsert('messages',{id:uid('msg'),projectId,agentId,role:'system',provenance:'system',createdAt:Date.now(),text:`${agent?.name ?? "Agent"} could not complete this turn: `+String((error as Error).message)});}
      finally {setBusy(false);setWorkingAgentId(null);setRuntimeText('');setRuntimeActivity('');}
    },
    declineNotebookOffer(messageId:string){const message=ref.current.messages.find(m=>m.id===messageId&&m.projectId===projectId&&m.agentId==='hana');if(message)upsert('messages',{...message,notebookDeclined:true});},
    async saveReinaArt(messageId:string,share=false){
      if(!projectId||busy)return;
      const message=ref.current.messages.find(m=>m.id===messageId&&m.agentId==='reina'&&m.projectId===projectId);if(!message)throw Error('Art suggestion not found.');
      await window.nightshift.put('messages',message);
      const note=await window.nightshift.saveArtbook(projectId,messageId,share),loaded=await window.nightshift.load();commit({...ref.current,notes:loaded.notes,noteVersions:loaded.noteVersions,messages:loaded.messages,events:loaded.events});
      if(share){const text=`Reina prepared this shared art-direction proposal. Discuss the smallest production step, required tools, dependencies and verification. This is not permission to implement. Note: ${note.id} / version ${note.version}.\n\nOwner-edited direction:\n${note.body}`;updateSettings({selectedAgentId:'aki'});window.dispatchEvent(new CustomEvent('nightshift:compose',{detail:{projectId,agentId:'aki',text}}));window.dispatchEvent(new Event('nightshift:agent'));}
      return note;
    },
    async saveNagiIdea(messageId:string,share=false) {
      if(!projectId||busy)return;
      const note=nagiIdea(ref.current,projectId,messageId,share);
      upsert('notes',note);upsert('noteVersions',snapshotVersion(note));
      await window.nightshift.put('notes',note);
      log(share?'idea.handoff':'idea.saved',`${share?'Sent to Hana':'Saved private idea'}: ${note.title}`,projectId,'user',note.id);
      if(share){updateSettings({selectedAgentId:'hana'});window.dispatchEvent(new CustomEvent('nightshift:agent',{detail:'hana'}));await actions.sendMessage('hana',`Please help me plan this shared idea from Nagi. It is a suggestion, not approval to implement. Identify the goal, a small sequence of steps, dependencies, open questions and acceptance checks. Shared note: ${note.id} / version ${note.version}.\n\nOwner's source conversation:\n${JSON.stringify(note.origin?.conversation??[])}\n\nCurrent editable idea:\n${note.body}`,'discuss');}
      return note;
    },
    createNote(scope: "studio" | "project" = "project") {
      const now = Date.now();
      const n: Note = { id: uid("note"), title: "Untitled note", body: "", checklist: [], audience: "private", scope, projectId: projectId, lifecycle: "draft", pinned: false, archived: false, links: [], version: 1, everShared: false, createdAt: now, updatedAt: now };
      upsert("notes", n);
      upsert("noteVersions", snapshotVersion(n, now));
      log("note.created", `Created note`, projectId, "user", n.id);
      return n;
    },
    /** Saves a note. Content changes bump the version and snapshot history. */
    saveNote(id: ID, patch: Partial<Note>) {
      const n = ref.current.notes.find((x) => x.id === id);
      if (!n) return;
      const merged = { ...n, ...patch };
      if (merged.scope === "project" && !merged.projectId) merged.projectId = projectId;
      const changed = contentChanged(n, merged);
      const now = Date.now();
      const next: Note = { ...merged, version: changed ? n.version + 1 : n.version, everShared: n.everShared || merged.audience === "shared", updatedAt: changed ? now : n.updatedAt };
      if (next.audience === "shared" && next.lifecycle === "draft") next.lifecycle = "shared-suggestion";
      upsert("notes", next);
      if (changed) upsert("noteVersions", snapshotVersion(next, now));
      if (patch.audience && patch.audience !== n.audience) log("note.visibility", `Note “${next.title}” is now ${patch.audience}`, next.projectId, "user", id);
      if (patch.archived !== undefined && patch.archived !== n.archived) log(patch.archived ? "note.archived" : "note.restored", `${patch.archived ? "Archived" : "Restored"} note “${n.title}”`, n.projectId, "user", id);
      if (patch.lifecycle && patch.lifecycle !== n.lifecycle) log("note.lifecycle", `Note “${n.title}” → ${patch.lifecycle}`, n.projectId, "user", id);
    },
    requestReview(noteId: ID) {
      const s = ref.current;
      const note = s.notes.find((n) => n.id === noteId);
      if (!note || note.audience !== "shared") return null;
      const reviewProjectId = projectId;
      const r: Review = { id: uid("rev"), noteId, projectId: reviewProjectId, sourceVersion: note.version, status: "running", engine: "local-rules", interpretation: "", conflicts: [], nextSteps: [], replies: [], createdAt: Date.now() };
      upsert("reviews", r);
      log("review.requested", `Preview review (local rules) of “${note.title}” v${note.version}`, note.projectId, "user", r.id);
      const version = snapshotVersion(note);
      const t = setTimeout(() => {
        reviewTimers.current.delete(r.id);
        const cur = ref.current.reviews.find((x) => x.id === r.id);
        if (!cur) return;
        const others = agentReadableNotes(ref.current.notes, reviewProjectId);
        const decisions = ref.current.decisions.filter((d) => d.status === "approved" && (d.projectId === null || d.projectId === reviewProjectId));
        const { review, applied } = applyReviewResult(cur, localRulesReview(version, others, decisions));
        if (applied) {
          upsert("reviews", review);
          log("review.completed", `Preview review finished for v${r.sourceVersion}`, note.projectId, "local-rules", r.id);
        }
      }, 700);
      reviewTimers.current.set(r.id, t);
      return r;
    },
    cancelReview(id: ID) {
      const r = ref.current.reviews.find((x) => x.id === id);
      if (!r || (r.status !== "running" && r.status !== "pending")) return;
      clearTimeout(reviewTimers.current.get(id));
      reviewTimers.current.delete(id);
      upsert("reviews", { ...r, status: "cancelled", completedAt: Date.now() });
      log("review.cancelled", "Review cancelled; note unchanged", r.projectId, "user", id);
    },
    replyToReview(id: ID, text: string) {
      const r = ref.current.reviews.find((x) => x.id === id);
      if (!r) return;
      const now = Date.now();
      upsert("reviews", {
        ...r,
        replies: [
          ...r.replies,
          { id: uid("rr"), role: "user", text, createdAt: now },
          { id: uid("rr"), role: "system", text: "Saved. Hana's model runtime isn't connected, so there's no conversational reply — run another Preview review after editing the note.", createdAt: now + 1 },
        ],
      });
      log("review.reply", "Replied to Hana's review", r.projectId, "user", id);
    },
    keepIdea(id: ID) {
      const r = ref.current.reviews.find((x) => x.id === id);
      if (!r) return;
      upsert("reviews", { ...r, keptAsIdea: true });
      const n = ref.current.notes.find((x) => x.id === r.noteId);
      if (n && n.lifecycle !== "approved-direction") actions.saveNote(n.id, { lifecycle: "discussed" });
      log("review.kept", "Kept as idea (no brief prepared)", r.projectId, "user", id);
    },
    prepareProposal(noteId: ID, reviewId: ID | null): Proposal | null {
      const n = ref.current.notes.find((x) => x.id === noteId);
      if (!n || !projectId || n.audience !== 'shared' || n.archived) return null;
      const review = ref.current.reviews.find(r=>r.id===reviewId);
      if(review && (review.sourceVersion!==n.version || review.projectId!==projectId)) return null;
      const draft = { ...draftProposal(n, projectId, reviewId, review), id: `prop_${projectId}_${n.id}_v${n.version}` };
      const existing = ref.current.proposals.find((p) => p.id === draft.id);
      if (existing) return existing;
      upsert("proposals", draft);
      log("proposal.drafted", `Brief drafted from “${n.title}” v${n.version}`, draft.projectId, "user", draft.id);
      return draft;
    },
    saveProposal(p: Proposal) {
      const cur = ref.current.proposals.find((x) => x.id === p.id);
      if (cur?.status === "sent") return;
      upsert("proposals", { ...p, updatedAt: Date.now() });
    },
    sendProposal(p: Proposal) {
      const source=ref.current.notes.find(n=>n.id===p.noteId);
      if(!source || source.audience!=='shared' || source.archived || source.version!==p.sourceVersion || (source.scope==='project' && source.projectId!==p.projectId)) throw new Error('This note changed or is no longer shared. Prepare a fresh brief.');
      const res = sendProposalPure(ref.current.proposals, p);
      if (res.duplicate) return res;
      upsert("proposals", res.proposal);
      const now = Date.now();
      const task: Task = { id: `task_${p.id}`, projectId: p.projectId, title: `Scope proposal: ${p.goal}`, detail: `Waiting for Aki to scope this against current direction. Proposal only — not approval, not execution.\n\nGoal: ${p.goal}\nBoundaries: ${p.boundaries}\nDependencies: ${p.dependencies || "—"}\nAcceptance:\n${p.acceptance || "—"}`, status: "queued", sourceProposalId: p.id, createdAt: now, updatedAt: now };
      task.handoff = {source:"hana",destination:"aki",originalNote:structuredClone(source),proposal:structuredClone(res.proposal),approvedDecisionIds:ref.current.decisions.filter(d=>d.status==='approved'&&(d.projectId===null||d.projectId===p.projectId)).map(d=>d.id),approval:"proposal-only"};
      if (!ref.current.tasks.some((t) => t.id === task.id)) upsert("tasks", task);
      upsert("messages", { id: uid("msg"), projectId: p.projectId, agentId: "aki", role: "system", provenance: "system", createdAt: now, text: `Proposal received from Hana's notebook: “${p.goal}” (note v${p.sourceVersion}). Queued for your discussion with Aki. No implementation has started.` });
      log("proposal.sent", `Sent proposal “${p.goal}” to Aki`, p.projectId, "user", p.id);
      return res;
    },
    updateTask(id: ID, status: Task["status"]) {
      const t = ref.current.tasks.find((x) => x.id === id);
      if (!t) return;
      if (t.schemaVersion === 1) return;
      upsert("tasks", { ...t, status, updatedAt: Date.now() });
      log(`task.${status}`, `Task “${t.title}” → ${status}`, t.projectId, "user", id);
    },
    saveDecision(d: Partial<Decision> & { title: string }) {
      const now = Date.now();
      const cur = d.id ? ref.current.decisions.find((x) => x.id === d.id) : undefined;
      const rec: Decision = { id: uid("dec"), projectId: projectId, reason: "", status: "proposed", createdAt: now, ...cur, ...d, updatedAt: now } as Decision;
      upsert("decisions", rec);
      log(cur ? "decision.updated" : "decision.created", `${cur ? "Updated" : "Recorded"} decision “${rec.title}” [${rec.status}]`, rec.projectId, "user", rec.id);
    },
    supersede(id: ID, replacementTitle: string, reason: string) {
      const old = ref.current.decisions.find((x) => x.id === id);
      if (!old) return;
      const now = Date.now();
      const nu: Decision = { id: uid("dec"), projectId: old.projectId, title: replacementTitle, reason, status: "approved", createdAt: now, updatedAt: now };
      upsert("decisions", nu);
      upsert("decisions", { ...old, status: "superseded", supersededBy: nu.id, updatedAt: now });
      log("decision.superseded", `“${old.title}” superseded by “${nu.title}”`, old.projectId, "user", nu.id);
    },
    addAsset(a: Omit<Asset, "id" | "createdAt">) {
      const rec = { ...a, id: uid("asset"), createdAt: Date.now() };
      upsert("assets", rec);
      log("asset.added", `Added reference “${a.label}”`, a.projectId, "user", rec.id);
    },
    saveCurated(id: ID, text: string) {
      upsert("curated", { id, text, provenance: "user", updatedAt: Date.now() });
      log("memory.curated", `Edited curated context (${id === "studio" ? "studio" : "project"})`, id === "studio" ? null : id, "user");
    },
    async importBackup(data: Snapshot, mode: "merge" | "replace") {
      if (!adapter.current) return;
      const keepSettings = { ...getSettings(), seeded: true };
      const next = mode === "replace" ? { ...emptySnapshot(), ...data, settings: [keepSettings], profiles: ref.current.profiles } : mergeSnapshots(ref.current, data);
      setSave("saving");
      try {
        await adapter.current.replaceAll(next);
        commit(next);
        setSave("saved");
        log("backup.imported", `Imported backup (${mode})`, null, "import");
      } catch (e) {
        console.error(e);
        setSave("failed");
        throw e;
      }
    },
  };

  return { snap, ready, loadError, save, failed, settings, project, projectId, actions, adapterInfo: adapter.current, busy, workingAgentId, runtimeText, runtimeActivity,runtimeSpeakerId };
}

type Studio = ReturnType<typeof useStudioState>;
const Ctx = createContext<Studio | null>(null);

export function StudioProvider({ children, adapterFactory }: { children: ReactNode; adapterFactory?: () => StorageAdapter }) {
  const factory = useMemo(() => adapterFactory ?? (() => createIndexedDbAdapter()), [adapterFactory]);
  const s = useStudioState(factory);
  return <Ctx.Provider value={s}>{children}</Ctx.Provider>;
}

export function useStudio() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStudio outside StudioProvider");
  return c;
}

