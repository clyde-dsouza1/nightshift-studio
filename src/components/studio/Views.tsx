import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useStudio } from "@/lib/studio/store";
import { AGENTS, type Decision } from "@/lib/studio/model";
import type { View } from "./Shell";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { GameLibrary } from "./GameLibrary";

export function InboxView({ go }: { go: (v: View) => void }) {
  const { snap, projectId, actions } = useStudio();
  const reviews = snap.reviews.filter((r) => r.status === "completed" && !r.keptAsIdea && (r.projectId === projectId || r.projectId === null) && !snap.proposals.some((p) => p.reviewId === r.id && p.status === "sent"));
  const drafts = snap.proposals.filter((p) => p.projectId === projectId && p.status === "draft");
  const sent = snap.proposals.filter((p) => p.projectId === projectId && p.status === "sent").sort((a, b) => (b.sentAt ?? 0) - (a.sentAt ?? 0));
  const proposed = snap.decisions.filter((d) => d.status === "proposed" && (d.projectId === projectId || d.projectId === null));
  const noteTitle = (id: string) => snap.notes.find((n) => n.id === id)?.title ?? "(note)";
  const empty = !reviews.length && !drafts.length && !proposed.length;
  return (
    <div className="h-full overflow-y-auto p-4 md:p-8"><div className="mx-auto max-w-3xl space-y-6">
      {empty && <p className="panel p-5 text-muted-foreground">Nothing needs you right now.</p>}
      {reviews.length > 0 && <Section title="Review results waiting on you">{reviews.map((r) => (
        <Card key={r.id} title={noteTitle(r.noteId)} sub={`Hana preview review of v${r.sourceVersion} · local rules`}><button className="btn" onClick={() => go("notebook")}>Open in notebook</button></Card>))}</Section>}
      {drafts.length > 0 && <Section title="Brief drafts not yet sent">{drafts.map((p) => (
        <Card key={p.id} title={p.goal} sub={`From “${noteTitle(p.noteId)}” v${p.sourceVersion}`}><button className="btn" onClick={() => go("notebook")}>Continue in notebook</button></Card>))}</Section>}
      {proposed.length > 0 && <Section title="Decisions awaiting your approval">{proposed.map((d) => (
        <Card key={d.id} title={d.title} sub={d.reason}><button className="btn btn-primary" onClick={() => actions.saveDecision({ ...d, status: "approved" })}>Approve</button></Card>))}</Section>}
      <Section title="Sent proposals (Aki's inbox)">{sent.length === 0 ? <p className="text-sm text-muted-foreground">None sent yet.</p> : sent.map((p) => (
        <Card key={p.id} title={p.goal} sub={`Sent ${new Date(p.sentAt!).toLocaleString()} · note v${p.sourceVersion} · queued, not started`} />))}</Section>
    </div></div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h2 className="mb-2 text-lg">{title}</h2><div className="space-y-2">{children}</div></section>;
}
function Card({ title, sub, children }: { title: string; sub: string; children?: React.ReactNode }) {
  return <div className="panel flex flex-wrap items-center gap-3 p-4"><div className="min-w-0 flex-1"><p className="font-semibold">{title}</p><p className="text-sm text-muted-foreground">{sub}</p></div>{children}</div>;
}

export function BibleView() {
  const { snap, projectId, project, actions } = useStudio();
  const [title, setTitle] = useState("");
  const [reason, setReason] = useState("");
  const [studio, setStudio] = useState(false);
  const [sup, setSup] = useState<Decision | null>(null);
  const [edit, setEdit] = useState<Decision | null>(null);
  const list = snap.decisions.filter((d) => d.projectId === projectId || d.projectId === null).sort((a, b) => b.updatedAt - a.updatedAt);
  const group = (s: Decision["status"]) => list.filter((d) => d.status === s);
  return (
    <div className="h-full overflow-y-auto p-4 md:p-8"><div className="mx-auto max-w-3xl space-y-6">
      <p className="text-sm text-muted-foreground">Approved guidelines for <b className="text-foreground">{project?.name}</b> plus studio-wide ones. Only <b>approved</b> decisions enter agent context; proposed ones never become instructions automatically.</p>
      <form className="panel space-y-2 p-4" onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; actions.saveDecision({ title: title.trim(), reason: reason.trim(), status: "approved", projectId: studio ? null : projectId }); setTitle(""); setReason(""); }}>
        <p className="font-display font-bold">Record a decision</p>
        <input className="field" placeholder="Decision (e.g. Cite sources in the final brief)" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Decision" />
        <textarea className="field" rows={2} placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason" />
        <div className="flex items-center gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={studio} onChange={(e) => setStudio(e.target.checked)} />Studio-wide</label><button className="btn btn-primary ml-auto">Approve & record</button></div>
      </form>
      {(["approved", "proposed", "superseded"] as const).map((s) => group(s).length > 0 && (
        <Section key={s} title={s === "approved" ? "Approved" : s === "proposed" ? "Proposed (not yet approved)" : "Superseded (kept for history)"}>
          {group(s).map((d) => (
            <div key={d.id} className="panel p-4">
              {s === "approved" && <span className="ink-stamp">Approved</span>}
              <p className={`font-semibold ${s === "superseded" ? "text-muted-foreground line-through" : ""}`}>{d.title}</p>
              <p className="text-sm text-muted-foreground">{d.reason || "No reason recorded."}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{d.projectId ? "Project" : "Studio-wide"} · updated {new Date(d.updatedAt).toLocaleString()}{d.sourceNoteId ? ` · from note v${d.sourceVersion}` : ""}</p>
              {s !== "superseded" && <div className="mt-2 flex gap-2">
                <button className="btn" onClick={() => setEdit(d)}>Edit</button>
                {s === "proposed" && <button className="btn btn-primary" onClick={() => actions.saveDecision({ ...d, status: "approved" })}>Approve</button>}
                {s === "approved" && <button className="btn" onClick={() => setSup(d)}>Supersede…</button>}
              </div>}
            </div>
          ))}
        </Section>
      ))}
      <DecisionDialog d={edit} title="Edit decision" onClose={() => setEdit(null)} onSave={(t, r) => edit && actions.saveDecision({ ...edit, title: t, reason: r })} />
      <DecisionDialog d={sup ? { ...sup, title: "", reason: "" } : null} title={`Replace “${sup?.title}”`} onClose={() => setSup(null)} onSave={(t, r) => sup && actions.supersede(sup.id, t, r)} />
    </div></div>
  );
}

function DecisionDialog({ d, title, onClose, onSave }: { d: Decision | null; title: string; onClose: () => void; onSave: (t: string, r: string) => void }) {
  const [t, setT] = useState("");
  const [r, setR] = useState("");
  return (
    <Dialog open={!!d} onOpenChange={(o) => { if (o && d) { setT(d.title); setR(d.reason); } if (!o) onClose(); }}>
      <DialogContent onOpenAutoFocus={() => { if (d) { setT(d.title); setR(d.reason); } }}>
        <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>Changes are recorded in the event history.</DialogDescription></DialogHeader>
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (t.trim()) { onSave(t.trim(), r.trim()); onClose(); } }}>
          <input className="field" value={t} onChange={(e) => setT(e.target.value)} aria-label="Decision" placeholder="Decision" />
          <textarea className="field" rows={3} value={r} onChange={(e) => setR(e.target.value)} aria-label="Reason" placeholder="Reason" />
          <div className="flex justify-end gap-2"><button type="button" className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary">Save</button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AssetsView() {
  return <GameLibrary />;
}

export function AgentDialog({ agentId, onClose, go }: { agentId: string | null; onClose: () => void; go: (v: View) => void }) {
  const { snap, projectId, actions } = useStudio();
  const a = AGENTS.find((x) => x.id === agentId);
  const count = snap.messages.filter((m) => m.agentId === agentId && m.projectId === projectId).length;
  return (
    <Dialog open={!!a} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        {a && (<>
          <DialogHeader><DialogTitle>{a.name} · {a.role}</DialogTitle><DialogDescription>{a.id === 'aki' ? 'Aki coordinates the studio. Codex can inspect and implement in your connected project folder.' : 'Live conversation uses the provider selected in Settings. Specialists discuss and review; Aki coordinates implementation.'}</DialogDescription></DialogHeader>
          <p className="text-sm">{a.description}</p>
          {a.runtime !== "unavailable" && <p className="text-xs text-muted-foreground">{count} message(s) in this project.</p>}
          <div className="flex justify-end gap-2">
            <button className="btn btn-primary" onClick={() => { actions.updateSettings({ selectedAgentId: a.id }); go("desk"); }}>Talk to {a.name}</button>
            {a.id === "hana" && <button className="btn btn-primary" onClick={() => go("notebook")}>Open notebook</button>}
            <button className="btn" onClick={onClose}>Close</button>
          </div>
        </>)}
      </DialogContent>
    </Dialog>
  );
}

