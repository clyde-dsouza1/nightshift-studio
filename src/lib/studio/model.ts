// Nightshift Studio — record types and pure domain logic (no I/O).
// Everything here is deterministic and unit-tested; storage lives in repo.ts.

export type ID = string;
export type Provenance = "user" | "local-rules" | "system" | "import" | "sample" | "model" | "tool";
export { default as PROJECT_TYPES } from '../../../desktop/project-types.json';

export interface Project {
  projectType?: string;
  disciplines?: string[];
  id: ID;
  name: string;
  folderPath: string; // metadata only while the local bridge is disconnected
  status: "active" | "archived";
  currentGoal: string;
  blockers: string;
  sample?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface AgentProfile {
  id: ID;
  name: string;
  role: string;
  description: string;
  runtime: "local-rules-preview" | "unavailable" | "live";
  initial: string;
}

export interface Message {
  taskId?: string;
  taskRoomId?: string;
  artifactId?: string;
  contextSources?: {id:string;version:number}[];
  ideaCapture?: {title:string;summary:string;questions:string[];sourceNotes:{id:string;version:number}[];status:'pending'|'delivered';deliveredAt?:number};
  notebookSources?: {id:string;version:number}[];
  notebookIdeas?: {messageId:string;digest:string}[];
  researchNoteId?: string;
  notebookDraft?: {title:string;body:string;steps:string[];acceptance:string[]};
  notebookNoteId?: string;
  artDraft?: ArtDraft;
  artNoteId?: string;
  notebookDeclined?: boolean;
  id: ID;
  projectId: ID;
  agentId: ID;
  role: "user" | "agent" | "system";
  text: string;
  mode?: "discuss" | "implement" | "chill" | "deep-dive";
  provenance: Provenance;
  model?: string;
  createdAt: number;
}

export interface ChecklistItem {
  id: ID;
  text: string;
  done: boolean;
}
export interface RefLink {
  id: ID;
  label: string;
  url: string;
}

export type Lifecycle = "draft" | "shared-suggestion" | "discussed" | "approved-direction";

export interface ResearchRecord {
  schemaVersion:1;
  question:string;
  agentId:string;
  status:"running"|"completed"|"failed"|"interrupted"|"stopped";
  summary:string;
  sources:{id:string;url:string;title:string;status:"retrieved"|"unavailable";retrievedAt?:number;excerpt?:string;contentHash?:string;error?:string}[];
  findings:{text:string;sourceIds:string[]}[];
  suggestions:string[];
  limitations:string[];
  createdAt:number;
  completedAt?:number;
}
export interface Note {
  feature?: import('./features').FeatureSpec;
  featureInspection?: import('./features').FeatureInspection;
  artDirection?: {schemaVersion:1;sourceMessageId:string;draft:ArtDraft};
  research?: ResearchRecord;
  origin?: {agentId:"nagi";messageId:string;conversation:Message[];mode?:Message["mode"];referenceStatus:"unverified"};
  id: ID;
  title: string;
  body: string;
  checklist: ChecklistItem[];
  audience: "private" | "shared";
  scope: "studio" | "project";
  projectId: ID | null; // set when scope === "project"; also remembers origin project
  lifecycle: Lifecycle;
  pinned: boolean;
  archived: boolean;
  links: RefLink[];
  version: number;
  everShared: boolean;
  sample?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface NoteVersion {
  id: ID;
  noteId: ID;
  version: number;
  title: string;
  body: string;
  checklist: ChecklistItem[];
  audience: Note["audience"];
  scope: Note["scope"];
  projectId: ID | null;
  createdAt: number;
}

export interface ReviewReply {
  id: ID;
  role: "user" | "hana" | "system";
  text: string;
  createdAt: number;
}

export interface Review {
  id: ID;
  noteId: ID;
  projectId: ID | null;
  sourceVersion: number;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  engine: "local-rules" | "model";
  model?: string;
  interpretation: string;
  conflicts: string[];
  nextSteps: string[];
  replies: ReviewReply[];
  keptAsIdea?: boolean;
  createdAt: number;
  completedAt?: number;
}

export interface Proposal {
  id: ID; // stable: derived from note + version
  projectId: ID;
  noteId: ID;
  sourceVersion: number;
  reviewId: ID | null;
  goal: string;
  boundaries: string;
  dependencies: string;
  acceptance: string;
  status: "draft" | "sent";
  sentAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Decision {
  id: ID;
  projectId: ID | null; // null = studio-wide
  title: string;
  reason: string;
  status: "proposed" | "approved" | "superseded";
  supersededBy?: ID;
  sourceNoteId?: ID;
  sourceVersion?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Task {
  sourceNoteIds?: string[];
  artifacts?: {id:string;taskId:string;projectId:string;name:string;kind:'text';storage:'studio';provenance:'host-written';contentVerification:'unverified';sha256:string;bytes:number;sourceIds:string[];createdAt:number}[];
  assignments?: {specialistId:string;headId:string;question:string;depth:1}[];
  approvals?: {id:string;stage:string;status:string;by:'owner';reason:string;createdAt:number}[];
  handoffs?: {id:string;from:string;to:string;summary:string;artifactIds:string[];createdAt:number}[];
  schemaVersion?: 1;
  owner?: string;
  kind?: "implementation" | "team-review" | "note-review" | "research" | "studio-work";
  request?: string;
  context?: unknown;
  dependencies?: string[];
  verification?: "unverified" | "owner-reviewed";
  evidence?: ({id:string;source:"owner";text:string;createdAt:number}|{id:string;source:'host';claim:'artifact-content';artifactId:string;status:string;sha256:string;bytes:number;checkedAt:number;limitations:string})[];
  result?: {text:string;model?:string};
  error?: string;
  completedAt?: number;
  handoff?: {source:string;destination:string;originalNote:Note;proposal:Proposal;approvedDecisionIds:string[];approval:"proposal-only"};
  operations?: {type:string;state:string;itemId?:string;exitCode?:number;recordedAt:number}[];
  id: ID;
  projectId: ID;
  title: string;
  detail: string;
  status: "queued" | "running" | "completed" | "failed" | "stopped" | "needs-review" | "done";
  sourceProposalId?: ID;
  createdAt: number;
  updatedAt: number;
}

export interface StudioEvent {
  taskId?: string;
  detail?: unknown;
  id: ID;
  projectId: ID | null;
  type: string;
  summary: string;
  provenance: Provenance;
  refId?: ID;
  createdAt: number;
}

export interface Asset {
  id: ID;
  projectId: ID | null;
  label: string;
  url: string;
  kind: "image" | "link" | "model" | "audio" | "animation" | "texture" | "vfx" | "file";
  note: string;
  relativePath?: string;
  source?: string;
  createdAt: number;
}

export interface ArtDraft {
 title:string;
 kind:'direction'|'critique'|'concept'|'character'|'environment'|'blender'|'audio';
 intent:string;
 palette:{name:string;hex:string;reason:string}[];
 principles:string[];
 avoid:string[];
 checks:string[];
 references:{url:string;title:string;purpose:'style'|'subject'|'composition'|'lighting'|'mood'|'technical';status?:'retrieved'|'suggested';retrievedAt?:number}[];
 generationPrompt:string;
}

export interface Curated {
  id: ID; // projectId or "studio"
  text: string;
  provenance: Provenance;
  updatedAt: number;
}

export interface Settings {
  reinaMode?: 'professional'|'confident'|'playful-authority';
  nagiMode?: "chill" | "deep-dive";
  focusMode?: boolean;
  languageMode?: "clean" | "casual" | "unfiltered";
  languageIntensity?: Record<string, number>;
  id: "settings";
  lastProjectId: ID | null;
  hideArtwork: boolean;
  rightPanelOpen: boolean;
  seeded: boolean;
  uiVersion?: number;
  theme?: "reload" | "sketchbook" | "lavender" | "ink" | "forest" | "rosewood" | "amber";
  reducedMotion?: boolean;
  selectedAgentId?: string;
  artOverrides?: Record<string, string>;
  panelPosition?: { x: number; y: number };
  panelDocked?: boolean;
  provider?: "codex" | "openai" | "anthropic";
  model?: string;
  fastModel?: string;
  autoRoute?: boolean;
  updatedAt: number;
}

export interface TeamRoom {
  headId?: string;
  maxTurns?: number;
  workflow?: {version:number;headId:string;stage:string;status:string;requestId?:string;specialistId?:string;specialistTitle?:string;reviewStatus:'pending'|'changes-requested'|'accepted'|'blocked'};
  typingAgentId?: string;
  pendingOwnerMessageIds?: string[];
  taskId?: string;
  kind?: 'studio-work'|'implementation'|'group-chat';
  artifactIds?: string[];
  turnsUsed?: number;
  id: ID;
  projectId: ID;
  title: string;
  status: "running" | "completed" | "failed" | "stopped";
  createdAt: number;
  updatedAt: number;
  error?: string;
  summary?: string;
}

export interface TeamMessage {
  actorKind?: 'specialist'|'head';
  stage?: string;
  requestId?: string;
  specialistTitle?: string;
  replyRecipients?: string[];
  repliedBy?: string[];
  sourceNoteIds?: string[];
  taskId?: string;
  specialistId?: string;
  artifactId?: string;
  id: ID;
  roomId: ID;
  projectId: ID;
  agentId: ID;
  recipientId?: ID;
  text: string;
  kind: "brief" | "handoff" | "reply" | "summary" | "status";
  model?: string;
  createdAt: number;
}

export const STORES = [
  "projects",
  "profiles",
  "messages",
  "notes",
  "noteVersions",
  "reviews",
  "proposals",
  "decisions",
  "tasks",
  "events",
  "assets",
  "curated",
  "settings",
  "teamRooms",
  "teamMessages",
] as const;
export type StoreName = (typeof STORES)[number];

export interface Snapshot {
  projects: Project[];
  profiles: AgentProfile[];
  messages: Message[];
  notes: Note[];
  noteVersions: NoteVersion[];
  reviews: Review[];
  proposals: Proposal[];
  decisions: Decision[];
  tasks: Task[];
  events: StudioEvent[];
  assets: Asset[];
  curated: Curated[];
  settings: Settings[];
  teamRooms: TeamRoom[];
  teamMessages: TeamMessage[];
}

export const emptySnapshot = (): Snapshot => ({
  projects: [],
  profiles: [],
  messages: [],
  notes: [],
  noteVersions: [],
  reviews: [],
  proposals: [],
  decisions: [],
  tasks: [],
  events: [],
  assets: [],
  curated: [],
  settings: [],
  teamRooms: [],
  teamMessages: [],
});

export const uid = (p = "id") =>
  `${p}_${(globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 16)}`;

export const AGENTS: AgentProfile[] = [
  { id: "reina", name: "Reina", role: "Creative Director", description: "Calm authority, sharp artistic judgment and dry wit. Shapes visual identity, critiques noise, builds art briefs and coordinates artistic work with Aki.", runtime: "live", initial: "Re" },
  { id: "nagi", name: "Nagi", role: "Experience Director", description: "Opinionated, imaginative, and here to find the fun. Talks through mechanics and sends promising ideas to Hana.", runtime: "live", initial: "N" },
  { id: "aki", name: "Aki", role: "Engineering Director", initial: "A", runtime: "live", description: "Cheeky inventor. Scopes work, coordinates specialists and implements authorized changes through Codex." },
  { id: "hana", name: "Hana", role: "Design Director", initial: "H", runtime: "live", description: "Bookish, quietly mischievous design director. Shapes requirements, research and living design records without promoting suggestions to approved direction." },
  { id: "rika", name: "Rika", role: "Gameplay engineer", initial: "R", runtime: "live", description: "Prickly arcade ace. Owns control feel, mechanics and performance. Her advice is direct; the joystick started it." },
  { id: "hotaru", name: "Hotaru", role: "VFX artist", initial: "Ho", runtime: "live", description: "Bright and exacting. Shapes effects around motion, readability and a sensible particle budget." },
  { id: "mio", name: "Mio", role: "QA & player research", initial: "M", runtime: "live", description: "Quiet mystery nerd. Checks the small clues first, writes reproducible checks and labels untested claims." },
  { id: "sora", name: "Sora", role: "Concept art specialist", initial: "S", runtime: "live", description: "Thoughtful sketchbook collector. Protects visual identity, strong silhouettes and coherent references." },
  { id: "rin", name: "Rin", role: "Composer", initial: "Ri", runtime: "live", description: "Warm, slightly eccentric listener. Plans musical identity, sound cues and adaptive transitions." },
  { id: "mei", name: "Mei", role: "3D artist", initial: "Me", runtime: "live", description: "Patient prop maker. Thinks in silhouettes, topology and engine-ready exports. Uses the bounded Blender tools when available." },
  { id: "koharu", name: "Koharu", role: "Technical artist", initial: "K", runtime: "live", description: "Curious pipeline tinkerer. Connects art to engines and keeps import, scale, materials and performance verifiable." },
];

// ---------- Notes ----------

export function parseMentions(text: string): string[] {
  const names = AGENTS.map((a) => a.id);
  const found = new Set<string>();
  for (const m of text.matchAll(/@([a-zA-Z]+)/g)) {
    const n = m[1].toLowerCase();
    if (names.includes(n)) found.add(n);
  }
  return [...found];
}

/** True when the note content (not just metadata like pinned) differs. */
export function contentChanged(a: Pick<Note, "title" | "body" | "checklist" | "audience" | "scope" | "projectId">, b: typeof a) {
  return (
    a.title !== b.title ||
    a.body !== b.body ||
    a.audience !== b.audience ||
    a.scope !== b.scope ||
    a.projectId !== b.projectId ||
    JSON.stringify(a.checklist) !== JSON.stringify(b.checklist)
  );
}

export function snapshotVersion(note: Note, now = Date.now()): NoteVersion {
  return {
    id: `${note.id}_v${note.version}`,
    noteId: note.id,
    version: note.version,
    title: note.title,
    body: note.body,
    checklist: note.checklist.map((c) => ({ ...c })),
    audience: note.audience,
    scope: note.scope,
    projectId: note.projectId,
    createdAt: now,
  };
}

/** Notes visible in the notebook UI for a project (owner sees private too). */
export function notesForProject(notes: Note[], projectId: ID | null) {
  return notes.filter((n) => n.scope === "studio" || n.projectId === projectId);
}

/** The single gate agents read through. Private and other-project notes never pass. */
export function agentReadableNotes(notes: Note[], projectId: ID | null) {
  return notes.filter(
    (n) =>
      !n.archived &&
      n.audience === "shared" &&
      (n.scope === "studio" || (n.scope === "project" && projectId !== null && n.projectId === projectId)),
  );
}

// ---------- Reviews ----------

export function isReviewStale(review: Review, note: Note | undefined) {
  if (!note) return true;
  return review.sourceVersion !== note.version;
}

/**
 * Apply a (possibly late) review result. Results only ever write to the
 * review record — never to the note — and are dropped if the review was
 * cancelled or already finished. Staleness is computed, not overwritten.
 */
export function applyReviewResult(
  review: Review,
  result: Pick<Review, "interpretation" | "conflicts" | "nextSteps">,
  now = Date.now(),
): { review: Review; applied: boolean } {
  if (review.status !== "pending" && review.status !== "running") return { review, applied: false };
  return { review: { ...review, ...result, status: "completed", completedAt: now }, applied: true };
}

const STOP = new Set("the a an and or of to in on for with is it this that be we our my i as at by from are was will can should".split(" "));
const words = (s: string) =>
  new Set(
    s
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 3 && !STOP.has(w)),
  );

/** Deterministic "Preview review (local rules)". Not an AI model. */
export function localRulesReview(note: NoteVersion, others: Note[], decisions: Decision[]) {
  const text = `${note.title}\n${note.body}`.trim();
  const firstSentence = (note.body.split(/(?<=[.!?])\s+|\n/).find((s) => s.trim()) ?? "").trim();
  const nw = words(text);
  const conflicts: string[] = [];
  for (const o of others) {
    if (o.id === note.noteId) continue;
    const ow = words(`${o.title} ${o.body}`);
    const overlap = [...nw].filter((w) => ow.has(w));
    if (overlap.length >= 3) conflicts.push(`Possible overlap with note “${o.title}” (shared words: ${overlap.slice(0, 4).join(", ")}).`);
  }
  for (const d of decisions) {
    const dw = words(`${d.title} ${d.reason}`);
    const overlap = [...nw].filter((w) => dw.has(w));
    if (overlap.length >= 2) conflicts.push(`Check against approved decision “${d.title}” (touches: ${overlap.slice(0, 3).join(", ")}).`);
  }
  const open = note.checklist.filter((c) => !c.done);
  const nextSteps: string[] = [];
  if (note.body.trim().length < 80) nextSteps.push("Add a sentence on why this matters so Aki can scope it.");
  if (!/accept|done when|success|check/i.test(note.body)) nextSteps.push("Describe how you'd know it's done (acceptance checks).");
  if (open.length) nextSteps.push(`Resolve or carry over ${open.length} open checklist item${open.length > 1 ? "s" : ""}: ${open.slice(0, 3).map((c) => c.text).join("; ")}.`);
  if (/\?/.test(note.body)) nextSteps.push("Answer the open question(s) in the note before preparing a brief.");
  if (!nextSteps.length) nextSteps.push("Looks ready — prepare a brief for Aki, or keep it as an idea.");
  return {
    interpretation: firstSentence ? `Main idea (v${note.version}): ${firstSentence.slice(0, 220)}` : `Note v${note.version} has a title but no body yet.`,
    conflicts,
    nextSteps,
  };
}

// ---------- Proposals ----------

export const proposalIdFor = (noteId: ID, version: number) => `prop_${noteId}_v${version}`;

export function draftProposal(note: Note, projectId: ID, reviewId: ID | null, review?: Review, now = Date.now()): Proposal {
  return {
    id: proposalIdFor(note.id, note.version),
    projectId,
    noteId: note.id,
    sourceVersion: note.version,
    reviewId,
    goal: note.title,
    boundaries: "Discuss and scope only. No implementation without explicit authorization.",
    dependencies: "",
    acceptance: (review?.nextSteps ?? []).join("\n"),
    status: "draft",
    createdAt: now,
    updatedAt: now,
  };
}

/** Send exactly once. Returns duplicate=true if already sent under the stable ID. */
export function sendProposal(existing: Proposal[], p: Proposal, now = Date.now()) {
  const prior = existing.find((x) => x.id === p.id);
  if (prior?.status === "sent") return { proposal: prior, duplicate: true as const };
  return { proposal: { ...p, status: "sent" as const, sentAt: now, updatedAt: now }, duplicate: false as const };
}

// ---------- Retrieval (bounded agent context) ----------

export interface AgentContext {
  agentId: ID;
  projectId: ID | null;
  notes: Note[];
  decisions: Decision[];
  messages: Message[];
  curated: Curated[];
  excluded: { privateNotes: number; otherProjectNotes: number; archived: number };
  text: string;
  truncated: boolean;
}

export function buildAgentContext(
  s: Snapshot,
  projectId: ID | null,
  agentId: ID,
  opts: { query?: string; maxChars?: number; maxMessages?: number } = {},
): AgentContext {
  const maxChars = opts.maxChars ?? 6000;
  let notes = agentReadableNotes(s.notes, projectId);
  const excluded = {
    privateNotes: s.notes.filter((n) => n.audience === "private").length,
    otherProjectNotes: s.notes.filter((n) => n.scope === "project" && n.projectId !== projectId).length,
    archived: s.notes.filter((n) => n.archived).length,
  };
  if (opts.query?.trim()) {
    const q = words(opts.query);
    const score = (n: Note) => [...words(`${n.title} ${n.body}`)].filter((w) => q.has(w)).length;
    notes = [...notes].sort((a, b) => score(b) - score(a));
  }
  const decisions = s.decisions.filter((d) => d.status === "approved" && (d.projectId === null || d.projectId === projectId));
  const messages = s.messages
    .filter((m) => m.projectId === projectId && m.agentId === agentId)
    .filter(m=>[...(m.contextSources??[]),...(m.notebookSources??[]),...(m.ideaCapture?.sourceNotes??[])].every(ref=>s.notes.some(n=>n.id===ref.id&&n.version===ref.version&&n.audience==='shared'&&!n.archived&&(n.scope==='studio'||n.projectId===projectId))))
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(-(opts.maxMessages ?? 12));
  const curated = s.curated.filter((c) => c.id === "studio" || c.id === projectId);
  const project = s.projects.find((p) => p.id === projectId);

  const parts: string[] = [];
  if (project) parts.push(`# Project: ${project.name}\nGoal: ${project.currentGoal || "(none)"}\nBlockers: ${project.blockers || "(none)"}`);
  for (const c of curated) parts.push(`## Curated context (${c.id === "studio" ? "studio" : "project"}, ${c.provenance})\n${c.text}`);
  if (decisions.length) parts.push(`## Approved decisions\n${decisions.map((d) => `- ${d.title} — ${d.reason}`).join("\n")}`);
  for (const n of notes) parts.push(`## Note: ${n.title} (v${n.version}, ${n.scope})\n${n.body}`);
  if (messages.length) parts.push(`## Recent conversation\n${messages.map((m) => `${m.role}: ${m.text}`).join("\n")}`);
  let text = parts.join("\n\n");
  const truncated = text.length > maxChars;
  if (truncated) text = text.slice(0, maxChars) + "\n…(truncated to budget)";
  return { agentId, projectId, notes, decisions, messages, curated, excluded, text, truncated };
}

// ---------- Backup / export ----------

export const BACKUP_FORMAT = "nightshift-studio-backup";
export const SCHEMA_VERSION = 2;

export interface Backup {
  format: typeof BACKUP_FORMAT;
  schemaVersion: number;
  exportedAt: string;
  includesPrivate: boolean;
  data: Snapshot;
}

export function buildBackup(s: Snapshot, includePrivate = true, now = new Date()): Backup {
  const data = includePrivate ? s : stripPrivate(s);
  return { format: BACKUP_FORMAT, schemaVersion: SCHEMA_VERSION, exportedAt: now.toISOString(), includesPrivate: includePrivate, data };
}

export function stripPrivate(s: Snapshot): Snapshot {
  const priv = new Set(s.notes.filter((n) => n.audience === "private").map((n) => n.id));
  const restricted = new Set(s.tasks.filter(t=>[...(t.sourceNoteIds??[]),...(t.artifacts??[]).flatMap(a=>a.sourceIds),...(t.handoff?[t.handoff.originalNote.id]:[])].some(id=>!s.notes.some(n=>n.id===id&&n.audience==='shared'&&!n.archived&&(n.scope==='studio'||n.projectId===t.projectId)))).map(t=>t.id));
  return {
    ...s,
    messages:s.messages.filter(m=>[...(m.contextSources??[]),...(m.notebookSources??[]),...(m.ideaCapture?.sourceNotes??[])].every(source=>s.notes.some(n=>n.id===source.id&&n.audience==='shared'&&!n.archived&&(n.scope==='studio'||n.projectId===m.projectId)))).map(({contextSources,ideaCapture,notebookSources,notebookIdeas,...message})=>message),
    notes: s.notes.filter((n) => !priv.has(n.id)).map(n=>n.feature?{...n,featureInspection:undefined,feature:{...n.feature,dependencies:n.feature.dependencies.filter(id=>!priv.has(id)),researchNoteIds:n.feature.researchNoteIds.filter(id=>!priv.has(id))}}:n),
    noteVersions: s.noteVersions.filter(v=>v.audience==='shared'&&s.notes.some(n=>n.id===v.noteId&&n.audience==='shared')).map(v=>{const record=v as NoteVersion & {feature?:import('./features').FeatureSpec;featureInspection?:unknown};return {...record,featureInspection:undefined,...(record.feature?{feature:{...record.feature,dependencies:record.feature.dependencies.filter(id=>!priv.has(id)),researchNoteIds:record.feature.researchNoteIds.filter(id=>!priv.has(id))}}:{})};}),
    reviews: s.reviews.filter((r) => !priv.has(r.noteId)),
    tasks: s.tasks.map(task => ({...task,result:restricted.has(task.id)?undefined:task.result,sourceNoteIds:task.sourceNoteIds?.filter(id=>!priv.has(id)),artifacts:undefined,evidence:restricted.has(task.id)?[]:task.evidence?.filter(e=>e.source==='owner'),handoffs:restricted.has(task.id)?[]:task.handoffs?.map(h=>({...h,artifactIds:[]})),context:task.schemaVersion===1?{project:{id:task.projectId}}:undefined,handoff:task.handoff && !restricted.has(task.id) ? task.handoff : undefined})),
    events: s.events.map(e=>e.taskId?{...e,provenance:'import',detail:undefined}:e),
    teamRooms:s.teamRooms.filter(r=>!r.taskId||!restricted.has(r.taskId)).map(r=>({...r,artifactIds:undefined})),
    teamMessages:s.teamMessages.filter(m=>(!m.taskId||!restricted.has(m.taskId))&&!(m.sourceNoteIds??[]).some(id=>!s.notes.some(n=>n.id===id&&n.audience==='shared'&&!n.archived&&(n.scope==='studio'||n.projectId===m.projectId)))).map(m=>({...m,artifactId:undefined,sourceNoteIds:undefined})),
  };
}

export function validateBackup(raw: unknown): { ok: true; backup: Backup } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "File is not a JSON object." };
  const b = raw as Partial<Backup>;
  if (b.format !== BACKUP_FORMAT) return { ok: false, error: "Not a Nightshift Studio backup (format field missing or wrong)." };
  if (typeof b.schemaVersion !== "number" || b.schemaVersion > SCHEMA_VERSION)
    return { ok: false, error: `Unsupported schema version ${String(b.schemaVersion)}.` };
  if (!b.data || typeof b.data !== "object") return { ok: false, error: "Backup has no data section." };
  for (const store of STORES) {
    const arr = (b.data as unknown as Record<string, unknown>)[store];
    if (arr === undefined) continue;
    if (!Array.isArray(arr)) return { ok: false, error: `“${store}” must be a list.` };
    for (const r of arr) if (!r || typeof r !== "object" || typeof (r as { id?: unknown }).id !== "string") return { ok: false, error: `A record in “${store}” has no id.` };
  }
  const data = { ...emptySnapshot(), ...(b.data as Partial<Snapshot>) } as Snapshot;
  return { ok: true, backup: { ...(b as Backup), data } };
}

export function analyzeCollisions(current: Snapshot, incoming: Snapshot) {
  let collisions = 0;
  let fresh = 0;
  for (const store of STORES) {
    if (store === "settings" || store === "profiles") continue;
    const ids = new Set((current[store] as { id: string }[]).map((r) => r.id));
    for (const r of incoming[store] as { id: string }[]) ids.has(r.id) ? collisions++ : fresh++;
  }
  return { collisions, fresh };
}

/** Merge keeps existing records on ID collision (never overwrites user data silently). */
export function mergeSnapshots(current: Snapshot, incoming: Snapshot): Snapshot {
  const out = { ...current } as Snapshot;
  for (const store of STORES) {
    if (store === "settings" || store === "profiles") continue;
    const ids = new Set((current[store] as { id: string }[]).map((r) => r.id));
    (out as unknown as Record<string, unknown[]>)[store] = [
      ...(current[store] as unknown[]),
      ...(incoming[store] as { id: string }[]).filter((r) => !ids.has(r.id)),
    ];
  }
  return out;
}

const fmt = (t?: number) => (t ? new Date(t).toISOString().replace("T", " ").slice(0, 16) : "—");

/** Deterministic human-readable memory summary. Raw history stays in the JSON/JSONL exports. */
export function buildMarkdownSummary(s: Snapshot, opts: { includePrivate: boolean }) {
  const src = opts.includePrivate ? s : stripPrivate(s);
  const out: string[] = [
    `# Nightshift Studio — memory summary`,
    ``,
    `Generated deterministically (no AI) at ${new Date().toISOString()}.`,
    opts.includePrivate ? `**Owner export: includes PRIVATE notes.**` : `Agent-context export: private notes excluded.`,
    ``,
    `## Studio-wide`,
  ];
  const studioCur = src.curated.find((c) => c.id === "studio");
  if (studioCur) out.push(`### Curated context\n${studioCur.text}`);
  const studioNotes = src.notes.filter((n) => n.scope === "studio" && !n.archived);
  if (studioNotes.length) out.push(`### Studio notes`, ...studioNotes.map((n) => `- **${n.title}** (v${n.version}, ${n.audience}) — ${n.body.slice(0, 160).replace(/\n/g, " ")}`));
  const studioDec = src.decisions.filter((d) => d.projectId === null);
  if (studioDec.length) out.push(`### Studio decisions`, ...studioDec.map((d) => `- [${d.status}] ${d.title} — ${d.reason}`));
  for (const p of src.projects) {
    out.push(``, `## Project: ${p.name}${p.status === "archived" ? " (archived)" : ""}${p.sample ? " (sample data)" : ""}`);
    out.push(`- Current goal: ${p.currentGoal || "—"}`, `- Blockers: ${p.blockers || "—"}`, `- Folder (metadata): ${p.folderPath || "—"}`);
    const cur = src.curated.find((c) => c.id === p.id);
    if (cur) out.push(`### Curated context (${cur.provenance}, updated ${fmt(cur.updatedAt)})`, cur.text);
    const dec = src.decisions.filter((d) => d.projectId === p.id);
    const approved = dec.filter((d) => d.status === "approved");
    const sup = dec.filter((d) => d.status === "superseded");
    const prop = dec.filter((d) => d.status === "proposed");
    out.push(`### Approved decisions`, ...(approved.length ? approved.map((d) => `- ${d.title} — because ${d.reason}`) : ["- none"]));
    if (prop.length) out.push(`### Proposed (not approved)`, ...prop.map((d) => `- ${d.title} — ${d.reason}`));
    if (sup.length) out.push(`### Superseded decisions`, ...sup.map((d) => `- ~~${d.title}~~ — ${d.reason}`));
    const tasks = src.tasks.filter((t) => t.projectId === p.id);
    out.push(`### Tasks`, ...(tasks.length ? tasks.map((t) => `- [${t.status}] ${t.title}`) : ["- none"]));
    const notes = src.notes.filter((n) => n.scope === "project" && n.projectId === p.id && !n.archived);
    out.push(`### Notes`, ...(notes.length ? notes.map((n) => `- **${n.title}** (v${n.version}, ${n.audience}, ${n.lifecycle})`) : ["- none"]));
    const props = src.proposals.filter((x) => x.projectId === p.id);
    if (props.length) out.push(`### Proposals`, ...props.map((x) => `- [${x.status}] ${x.goal} (note v${x.sourceVersion}, sent ${fmt(x.sentAt)})`));
    const links = [...notes.flatMap((n) => n.links), ...src.assets.filter((a) => a.projectId === p.id || a.projectId === null)];
    if (links.length) out.push(`### Source links`, ...links.map((l) => `- ${l.label}: ${l.url}`));
    const msgs = src.messages.filter((m) => m.projectId === p.id).sort((a, b) => a.createdAt - b.createdAt).slice(-20);
    if (msgs.length) out.push(`### Recent conversation (last ${msgs.length})`, ...msgs.map((m) => `- ${fmt(m.createdAt)} ${m.agentId}/${m.role}: ${m.text.slice(0, 200).replace(/\n/g, " ")}`));
  }
  return out.join("\n");
}

export function buildEventsJsonl(s: Snapshot) {
  return [...s.events].sort((a, b) => a.createdAt - b.createdAt).map((e) => JSON.stringify(e)).join("\n");
}

