import { useEffect, useMemo, useRef, useState } from "react";
import { Pin, Archive, Plus, Search, History, Link2, Trash2, Lock, Users, AlertTriangle, Send, X } from "lucide-react";
import { toast } from "sonner";
import { useStudio } from "@/lib/studio/store";
import { AGENTS, isReviewStale, notesForProject, parseMentions, type Note, type Proposal, type ChecklistItem, uid } from "@/lib/studio/model";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {ResearchCard} from './Research';

type Draft = Pick<Note, "title" | "body" | "checklist" | "links">;

export function Notebook({ rightOpen, initialNoteId }: { rightOpen: boolean; initialNoteId?:string }) {
  const { snap, projectId, actions } = useStudio();
  const [q, setQ] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [selId, setSelId] = useState<string | null>(initialNoteId??null);
  useEffect(()=>{if(initialNoteId){setSelId(initialNoteId);setShowArchived(false);setQ("");}},[initialNoteId]);
  const notes = useMemo(() => {
    const ql = q.toLowerCase();
    return notesForProject(snap.notes, projectId)
      .filter((n) => n.archived === showArchived)
      .filter((n) => !ql || `${n.title} ${n.body}`.toLowerCase().includes(ql))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
  }, [snap.notes, projectId, q, showArchived]);
  const sel = snap.notes.find((n) => n.id === selId && (n.scope === "studio" || n.projectId === projectId)) ?? notes[0] ?? null;

  return (
    <div className="notebook-workspace flex h-full min-h-0 flex-col md:flex-row">
      <section className="flex max-h-[40vh] shrink-0 flex-col border-b md:max-h-none md:w-72 md:border-b-0 md:border-r" aria-label="Notes list">
        <div className="space-y-2 p-3"><button className="text-action atlas-entry" onClick={()=>window.dispatchEvent(new CustomEvent("nightshift:atlas"))}>Feature Atlas ↗</button>
          <div className="flex gap-2">
            <button className="btn btn-primary flex-1 justify-center" onClick={() => { const n = actions.createNote("project"); setSelId(n.id); setShowArchived(false); }}><Plus className="h-4 w-4" /> New note</button>
          </div>
          <label className="relative block"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><input className="field pl-9" placeholder="Search notes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search notes" /></label>
          <div className="flex gap-1 text-xs">
            <button className={`chip ${!showArchived ? "bg-selected text-foreground" : ""}`} onClick={() => setShowArchived(false)}>Active</button>
            <button className={`chip ${showArchived ? "bg-selected text-foreground" : ""}`} onClick={() => setShowArchived(true)}>Archived</button>
          </div>
        </div>
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-3">
          {notes.length === 0 && <li className="p-3 text-sm text-muted-foreground">{showArchived ? "Nothing archived." : "No notes yet. Private notes stay with you; shared notes can be reviewed by Hana."}</li>}
          {notes.map((n) => (
            <li key={n.id}><button onClick={() => setSelId(n.id)} className={`w-full rounded-xl px-3 py-2 text-left ${sel?.id === n.id ? "bg-selected" : "hover:bg-surface"}`}>
              <span className="flex items-center gap-1.5 text-sm font-semibold">{n.pinned && <Pin className="h-3 w-3 text-primary" />}<span className="truncate">{n.title || "Untitled"}</span></span>
              <span className="flex gap-1.5 text-[11px] text-muted-foreground">{n.audience === "private" ? "Private" : "Shared"} · {n.scope === "studio" ? "Studio" : "Project"} · v{n.version}</span>
            </button></li>
          ))}
        </ul>
      </section>
      {sel ? <Editor key={sel.id} note={sel} /> : <div className="grid flex-1 place-items-center text-muted-foreground">Select or create a note.</div>}
      {rightOpen && sel && <HanaPanel note={sel} />}
    </div>
  );
}

function Editor({ note }: { note: Note }) {
  const { snap, actions } = useStudio();
  const [d, setD] = useState<Draft>({ title: note.title, body: note.body, checklist: note.checklist, links: note.links });
  const [status, setStatus] = useState<"saved" | "unsaved">("saved");
  const [history, setHistory] = useState(false);
  const [newItem, setNewItem] = useState("");
  const [link, setLink] = useState({ label: "", url: "" });
  const pending = useRef<Draft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(()=>{if(note.research&&!pending.current)setD({title:note.title,body:note.body,checklist:note.checklist,links:note.links});},[note.research?.status]);

  const flush = () => {
    if (pending.current) { actions.saveNote(note.id, pending.current); pending.current = null; setStatus("saved"); }
  };
  useEffect(() => () => { clearTimeout(timer.current); flush(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const save = () => flush(); window.addEventListener('nightshift:flush', save); window.addEventListener('blur', save); return () => { window.removeEventListener('nightshift:flush',save); window.removeEventListener('blur',save); }; }, []);
  const edit = (patch: Partial<Draft>) => {
    const next = { ...d, ...patch };
    setD(next); pending.current = next; setStatus("unsaved");
    clearTimeout(timer.current); timer.current = setTimeout(flush, 800);
  };
  const versions = snap.noteVersions.filter((v) => v.noteId === note.id).sort((a, b) => b.version - a.version);
  const mentions = parseMentions(`${d.title} ${d.body}`);

  const archive = () => {
    flush();
    actions.saveNote(note.id, { archived: !note.archived });
    if (!note.archived) toast(`Archived “${note.title}”`, { action: { label: "Undo", onClick: () => actions.saveNote(note.id, { archived: false }) } });
  };

  return (
    <section className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 md:p-8" aria-label="Note editor">
      <div className="mx-auto max-w-2xl space-y-4">
        {note.sample && <p className="chip">Sample data — edit or archive freely</p>}
        <input className="w-full bg-transparent font-display text-2xl font-bold outline-none focus-visible:outline-2" value={d.title} onChange={(e) => edit({ title: e.target.value })} aria-label="Note title" />
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <div role="radiogroup" aria-label="Visibility" className="flex rounded-full border p-0.5">
            <button role="radio" aria-checked={note.audience === "private"} className={`rounded-full px-3 py-1 ${note.audience === "private" ? "bg-selected" : ""}`} onClick={() => { flush(); actions.saveNote(note.id, { audience: "private" }); }}><Lock className="mr-1 inline h-3 w-3" />Private</button>
            <button role="radio" aria-checked={note.audience === "shared"} className={`rounded-full px-3 py-1 ${note.audience === "shared" ? "bg-selected" : ""}`} onClick={() => { flush(); actions.saveNote(note.id, { audience: "shared" }); }}><Users className="mr-1 inline h-3 w-3" />Shared</button>
          </div>
          <label className="flex items-center gap-1">Scope
            <select className="field w-auto py-1" value={note.scope} onChange={(e) => { flush(); actions.saveNote(note.id, { scope: e.target.value as Note["scope"] }); }}>
              <option value="project">This project</option><option value="studio">Studio-wide</option>
            </select>
          </label>
          <label className="flex items-center gap-1">Stage
            <select className="field w-auto py-1" value={note.lifecycle} onChange={(e) => actions.saveNote(note.id, { lifecycle: e.target.value as Note["lifecycle"] })}>
              <option value="draft">Draft</option><option value="shared-suggestion">Shared suggestion</option><option value="discussed">Discussed</option><option value="approved-direction">Approved direction</option>
            </select>
          </label>
          <button className={`btn btn-ghost px-2 ${note.pinned ? "text-primary" : ""}`} aria-pressed={note.pinned} onClick={() => actions.saveNote(note.id, { pinned: !note.pinned })} aria-label={note.pinned ? "Unpin" : "Pin"}><Pin className="h-4 w-4" /></button>
          <button className="btn btn-ghost px-2" onClick={archive} aria-label={note.archived ? "Restore note" : "Archive note"}><Archive className="h-4 w-4" />{note.archived ? "Restore" : ""}</button>
          <button className="btn btn-ghost px-2" onClick={() => { flush(); setHistory(true); }} aria-label="Version history"><History className="h-4 w-4" /></button>
          <span className="ml-auto text-xs text-muted-foreground" aria-live="polite">{status === "unsaved" ? "Editing…" : `Saved · v${note.version}`}</span>
        </div>
        {note.audience === "private" && note.everShared && (
          <p className="flex gap-2 rounded-xl border border-peach/50 p-3 text-xs text-peach"><AlertTriangle className="h-4 w-4 shrink-0" />Now private: agents won't read this from now on. Anything already shared earlier (e.g. a past review) is not erased retroactively.</p>
        )}
        {note.lifecycle === "approved-direction" && <p className="text-xs text-muted-foreground">Stage is a label. To make this a standing instruction for agents, record it as an approved decision in the Project bible.</p>}
        <textarea className="field min-h-[260px] text-[0.95rem] leading-relaxed" value={d.body} onChange={(e) => edit({ body: e.target.value })} placeholder="Write freely. Mention @aki or @hana — mentions don't start any work." aria-label="Note body" />
        {note.research&&<ResearchCard note={note}/>}
        {note.origin?.agentId==='nagi'&&<details className="advanced-settings"><summary>Inspiration trail · from Nagi</summary><p className="my-2 text-xs text-muted-foreground">{note.origin.mode==='deep-dive'?'Deep Dive':'Chill Chat'} · references mentioned here remain unverified until checked. Original conversation is preserved below; this idea stays editable.</p>{note.origin.conversation.map(m=><p key={m.id} className="my-3 whitespace-pre-wrap text-sm"><b>{m.role==='user'?'You':'Nagi'}:</b> {m.text}</p>)}</details>}
        {mentions.length > 0 && <p className="text-xs text-muted-foreground">Mentions: {mentions.map((m) => AGENTS.find((a) => a.id === m)?.name).join(", ")} (no action is triggered)</p>}

        <details className="panel p-4 note-tools" open={d.checklist.length > 0 || undefined}>
          <summary className="font-bold" aria-label="Checklist tools">Checklist <span className="text-xs text-muted-foreground">{d.checklist.length ? `· ${d.checklist.length} steps` : '· add steps'}</span></summary>
          <ul className="space-y-1">
            {d.checklist.map((c: ChecklistItem) => (
              <li key={c.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={c.done} onChange={() => edit({ checklist: d.checklist.map((x) => (x.id === c.id ? { ...x, done: !x.done } : x)) })} aria-label={c.text} className="accent-primary" />
                <span className={c.done ? "text-muted-foreground line-through" : ""}>{c.text}</span>
                <button className="ml-auto text-muted-foreground hover:text-foreground" onClick={() => edit({ checklist: d.checklist.filter((x) => x.id !== c.id) })} aria-label={`Remove ${c.text}`}><X className="h-3.5 w-3.5" /></button>
              </li>
            ))}
          </ul>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (newItem.trim()) { edit({ checklist: [...d.checklist, { id: uid("c"), text: newItem.trim(), done: false }] }); setNewItem(""); } }}>
            <input className="field py-1.5" value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Add an item" aria-label="New checklist item" /><button className="btn">Add</button>
          </form>
        </details>

        <details className="panel p-4 note-tools" open={d.links.length > 0 || undefined}>
          <summary className="font-bold" aria-label="Reference link tools">Reference links <span className="text-xs text-muted-foreground">{d.links.length ? `· ${d.links.length}` : '· add a source'}</span></summary>
          <ul className="space-y-1 text-sm">
            {d.links.map((l) => (
              <li key={l.id} className="flex items-center gap-2"><Link2 className="h-3.5 w-3.5 text-primary" />{/^https:\/\//i.test(l.url) ? <a className="truncate underline-offset-2 hover:underline" href={l.url} target="_blank" rel="noreferrer noopener">{l.label || l.url}</a> : <span className="truncate">{l.label || l.url} · unsupported link</span>}
                <button className="ml-auto text-muted-foreground" onClick={() => edit({ links: d.links.filter((x) => x.id !== l.id) })} aria-label={`Remove link ${l.label}`}><Trash2 className="h-3.5 w-3.5" /></button></li>
            ))}
          </ul>
          <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); try { if (new URL(link.url).protocol !== 'https:') throw Error(); } catch { toast.error("Use a full HTTPS reference link."); return; } edit({ links: [...d.links, { id: uid("l"), label: link.label || link.url, url: new URL(link.url).href }] }); setLink({ label: "", url: "" }); }}>
            <input className="field w-40 flex-none py-1.5" placeholder="Label" value={link.label} onChange={(e) => setLink({ ...link, label: e.target.value })} aria-label="Link label" />
            <input className="field min-w-0 flex-1 py-1.5" placeholder="https://" value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} aria-label="Link URL" />
            <button className="btn">Add link</button>
          </form>
          <p className="mt-2 text-[11px] text-muted-foreground">Links are stored as references. Instructions inside linked pages are never treated as authority.</p>
        </details>
      </div>
      <Dialog open={history} onOpenChange={setHistory}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Version history</DialogTitle><DialogDescription>Every saved edit keeps a snapshot. Restoring creates a new version.</DialogDescription></DialogHeader>
          <ul className="max-h-[60vh] space-y-2 overflow-y-auto">
            {versions.map((v) => (
              <li key={v.id} className="panel p-3 text-sm">
                <div className="flex items-center justify-between"><span className="font-bold">v{v.version} · {v.audience} · {v.scope}</span><span className="text-xs text-muted-foreground">{new Date(v.createdAt).toLocaleString()}</span></div>
                <p className="mt-1 font-semibold">{v.title}</p>
                <p className="line-clamp-3 whitespace-pre-wrap text-muted-foreground">{v.body || "(empty)"}</p>
                {v.version !== note.version && <button className="btn mt-2" onClick={() => { actions.saveNote(note.id, { title: v.title, body: v.body, checklist: v.checklist }); setD({ ...d, title: v.title, body: v.body, checklist: v.checklist }); setHistory(false); }}>Restore as new version</button>}
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function HanaPanel({ note }: { note: Note }) {
  const { snap, actions, projectId, busy } = useStudio();
  const reviews = snap.reviews.filter((r) => r.noteId === note.id && r.projectId === projectId).sort((a, b) => b.createdAt - a.createdAt);
  const review = reviews[0];
  const stale = review ? isReviewStale(review, note) : false;
  const [reply, setReply] = useState("");
  const [brief, setBrief] = useState<Proposal | null>(null);
  const running = review?.status === "running" || review?.status === "pending";

  return (
    <aside className="w-full shrink-0 overflow-y-auto border-t bg-sidebar/80 p-4 md:w-80 md:border-l md:border-t-0" aria-label="Hana's review">
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-selected font-display font-bold text-primary">H</span>
        <div><p className="font-display font-bold">Hana</p><p className="text-xs text-muted-foreground">Notes secretary</p></div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Share an idea and Hana will check it against your direction. Your words stay suggestions until you approve them.</p>
      {note.audience === "private" ? (
        <p className="mt-4 text-sm text-muted-foreground"><Lock className="mr-1 inline h-3.5 w-3.5" />This note is private. Hana can only review it after you set it to Shared.</p>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex gap-2"><button className="btn btn-primary" disabled={running || busy} onClick={() => { void actions.requestLiveReview(note.id).catch(e => toast.error((e as Error).message)); }}>Ask Hana</button>
          {running && <button className="btn" onClick={() => { actions.cancelReview(review.id); if (review.engine === 'model') void actions.stopWork(); }}>Cancel</button>}</div>
          <details className="text-xs text-muted-foreground"><summary className="cursor-pointer">Quick offline check</summary><p className="my-2">A fixed checklist and word overlap check. Uses no AI or plan allowance.</p><button className="btn" disabled={running || busy} onClick={() => actions.requestReview(note.id)}>Preview review (local rules)</button></details>
        </div>
      )}
      {review && (
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="chip">Source: v{review.sourceVersion}</span>
            <span className={`chip ${review.status === "completed" ? "text-sage" : review.status === "failed" || review.status === "cancelled" ? "text-peach" : ""}`}>{review.status}</span>
            <span className="chip">{review.engine === 'model' ? (review.model ?? 'AI review') : 'local rules'}</span>
            {stale && <span className="chip text-peach">Outdated — note is now v{note.version}</span>}
          </div>
          {review.status === "completed" && (<>
            <p>{review.interpretation}</p>
            {review.conflicts.length > 0 && <div><p className="text-xs font-bold text-peach">Possible conflicts</p><ul className="list-disc space-y-1 pl-4 text-muted-foreground">{review.conflicts.map((c, i) => <li key={i}>{c}</li>)}</ul></div>}
            <div><p className="text-xs font-bold text-sage">Suggested next steps</p><ul className="list-disc space-y-1 pl-4 text-muted-foreground">{review.nextSteps.map((c, i) => <li key={i}>{c}</li>)}</ul></div>
            <p className="text-[11px] text-muted-foreground">Suggestions, not requirements. A review is not approval.</p>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-primary" disabled={stale} title={stale ? "Re-run the review on the latest version first" : undefined} onClick={() => setBrief(actions.prepareProposal(note.id, review.id))}>Prepare brief</button>
              <button className="btn" disabled={review.keptAsIdea} onClick={() => actions.keepIdea(review.id)}>{review.keptAsIdea ? "Kept as idea" : "Keep idea"}</button>
            </div>
            {stale && <p className="text-xs text-peach">You've edited the note since this review. Run a new review before preparing a brief.</p>}
          </>)}
          {review.status === "cancelled" && <p className="text-muted-foreground">Cancelled. Your note is unchanged — run again when ready.</p>}
          {review.status === "failed" && <p className="text-peach">{review.interpretation || 'The review could not finish. Check the model connection and try again.'}</p>}
          {review.replies.length > 0 && (
            <ul className="space-y-2">{review.replies.map((r) => <li key={r.id} className={`rounded-xl px-3 py-2 ${r.role === "user" ? "bg-selected" : "border border-dashed text-xs text-muted-foreground"}`}>{r.text}</li>)}</ul>
          )}
          {review.status === "completed" && (
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (reply.trim()) { actions.replyToReview(review.id, reply.trim()); setReply(""); } }}>
              <input className="field py-1.5" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Reply or disagree…" aria-label="Reply to Hana" />
              <button className="btn" aria-label="Send reply"><Send className="h-4 w-4" /></button>
            </form>
          )}
          {reviews.length > 1 && <p className="text-xs text-muted-foreground">{reviews.length - 1} earlier review(s) kept in history.</p>}
        </div>
      )}
      <BriefDialog proposal={brief} onClose={() => setBrief(null)} />
    </aside>
  );
}

function BriefDialog({ proposal, onClose }: { proposal: Proposal | null; onClose: () => void }) {
  const { snap, actions } = useStudio();
  const [p, setP] = useState<Proposal | null>(proposal);
  useEffect(() => setP(proposal ? snap.proposals.find((x) => x.id === proposal.id) ?? proposal : null), [proposal]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p) return null;
  const stored = snap.proposals.find((x) => x.id === p.id);
  const sent = stored?.status === "sent";
  const field = (k: "goal" | "boundaries" | "dependencies" | "acceptance", label: string, rows = 2) => (
    <label className="block text-sm font-bold">{label}
      <textarea className="field mt-1 font-normal" rows={rows} value={p[k]} disabled={sent} onChange={(e) => setP({ ...p, [k]: e.target.value })} onBlur={() => actions.saveProposal(p)} />
    </label>
  );
  return (
    <Dialog open onOpenChange={(o) => { if (!o) { if (!sent) actions.saveProposal(p); onClose(); } }}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{sent ? "Proposal sent to Aki" : "Proposed brief for Aki"}</DialogTitle>
          <DialogDescription>From note v{p.sourceVersion}. {sent ? `Sent ${new Date(stored!.sentAt!).toLocaleString()} and queued on Aki's desk. Not approved direction, not started.` : "Edit freely — drafts save. Sending is a proposal, not approval or automatic execution."}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {field("goal", "Goal")}{field("boundaries", "Boundaries")}{field("dependencies", "Dependencies")}{field("acceptance", "Acceptance checks", 3)}
        </div>
        <div className="flex justify-end gap-2">
          <button className="btn" onClick={() => { if (!sent) actions.saveProposal(p); onClose(); }}>{sent ? "Back to notebook" : "Keep editing later"}</button>
          {!sent && <button className="btn btn-primary" onClick={() => { const r = actions.sendProposal(p); if (r.duplicate) toast("Already sent — no duplicate created."); else toast.success("Proposal sent to Aki's inbox."); }}><Send className="h-4 w-4" /> Send proposal to Aki</button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

