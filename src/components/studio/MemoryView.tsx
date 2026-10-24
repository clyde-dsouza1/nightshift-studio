import { useMemo, useState } from "react";
import { useStudio } from "@/lib/studio/store";
import { AGENTS, buildAgentContext } from "@/lib/studio/model";
import { ExportControls } from "./SettingsView";

export function MemoryView() {
  const { snap, projectId, project, actions } = useStudio();
  const [agent, setAgent] = useState("hana");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const ctx = useMemo(() => buildAgentContext(snap, projectId, agent, { query }), [snap, projectId, agent, query]);
  const curStudio = snap.curated.find((c) => c.id === "studio");
  const curProj = snap.curated.find((c) => c.id === projectId);
  const events = snap.events
    .filter((e) => e.projectId === projectId || e.projectId === null)
    .filter((e) => !search || e.summary.toLowerCase().includes(search.toLowerCase()) || e.type.includes(search.toLowerCase()))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 80);

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8"><div className="mx-auto max-w-4xl space-y-6">
      <section className="panel p-5 text-sm">
        <h2 className="text-lg">Where memory lives</h2>
        <p className="mt-1 text-muted-foreground">Your records live in a SQLite database on this PC. Readable project memory and activity history are written to local files. A backup is made when the app opens and before restoring data. Private notes stay out of agent memory files. Settings shows the folder; export a separate backup for protection against drive loss.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {([["studio", "Studio curated context", curStudio], [projectId!, `Project curated context — ${project?.name ?? ""}`, curProj]] as const).map(([id, label, cur]) => id && (
          <div key={id} className="panel p-4">
            <p className="font-display font-bold">{label}</p>
            <textarea key={`${id}-${cur?.updatedAt}`} className="field mt-2 text-sm" rows={5} defaultValue={cur?.text ?? ""} placeholder="Curated facts agents should always know. You write this; it is never auto-approved." onBlur={(e) => e.target.value !== (cur?.text ?? "") && actions.saveCurated(id, e.target.value)} aria-label={label} />
            <p className="mt-1 text-[11px] text-muted-foreground">{cur ? `Source: ${cur.provenance} · last updated ${new Date(cur.updatedAt).toLocaleString()}` : "Empty — saves when you leave the field."}</p>
          </div>
        ))}
      </section>

      <section className="panel p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg">Shared context preview</h2>
          <select className="field ml-auto w-auto py-1" value={agent} onChange={(e) => setAgent(e.target.value)} aria-label="Agent">{AGENTS.filter((a) => a.runtime !== "unavailable").map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">This previews shared notes and recent messages. Agents can also consult other chats in this project and recorded tasks.</p><input className="field mt-3" placeholder="Relevance search — ranks notes by matching words" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Relevance search" />
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="chip text-sage">{ctx.notes.length} shared notes</span>
          <span className="chip">{ctx.decisions.length} approved decisions</span>
          <span className="chip">{ctx.messages.length} recent messages</span>
          <span className="chip text-peach">Excluded: {ctx.excluded.privateNotes} private · {ctx.excluded.otherProjectNotes} other-project · {ctx.excluded.archived} archived</span>
          {ctx.truncated && <span className="chip text-peach">Trimmed to budget</span>}
        </div>
        <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-background p-3 font-sans text-xs text-muted-foreground">{ctx.text || "(nothing yet)"}</pre>
        <p className="mt-2 text-[11px] text-muted-foreground">Local note-selection preview. Live calls also use recent conversations and relevant saved research. This preview makes no model call.</p>
      </section>

      <ExportControls />

      <section className="panel p-5">
        <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg">Event history</h2><input className="field ml-auto w-56 py-1" placeholder="Filter events" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Filter events" /></div>
        <ul className="mt-3 max-h-96 space-y-1 overflow-y-auto text-sm">
          {events.map((e) => <li key={e.id} className="flex gap-3 border-b border-border/50 py-1.5"><span className="w-36 shrink-0 text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleString()}</span><span className="flex-1">{e.summary}</span><span className="chip">{e.provenance}</span></li>)}
          {events.length === 0 && <li className="text-muted-foreground">No events.</li>}
        </ul>
      </section>
    </div></div>
  );
}

