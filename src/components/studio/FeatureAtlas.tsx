import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Plus, RefreshCw, X } from 'lucide-react';
import { toast } from 'sonner';
import { useStudio } from '@/lib/studio/store';
import type { Note } from '@/lib/studio/model';
import type { FeatureSpec, FeatureView } from '@/lib/studio/features';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

type Mode = 'concept' | 'implementation' | 'experiment';
const modes: { id: Mode; name: string }[] = [{ id: 'concept', name: 'Concept Lab' }, { id: 'implementation', name: 'Implementation Explorer' }, { id: 'experiment', name: 'Experiment Bench' }];
const lines = (s: string) => s.split('\n').map(s => s.trim()).filter(Boolean);

export function FeatureAtlas({ initialNoteId }: { initialNoteId?: string }) {
  const { snap, projectId, project, actions, busy } = useStudio();
  const notes = snap.notes.filter(n => n.projectId === projectId && n.scope === 'project' && !n.archived);
  const features = notes.filter(n => n.feature);
  const [selected, setSelected] = useState(initialNoteId || '');
  const [view, setView] = useState<FeatureView | null>(null);
  const [mode, setMode] = useState<Mode>('concept');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [choose, setChoose] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const request = useRef(0);
  const note = features.find(n => n.id === selected) || features[0];
  const context = `${projectId}:${note?.id}`;
  const contextRef = useRef(context); contextRef.current = context;
  useEffect(() => { if (initialNoteId) setSelected(initialNoteId); }, [initialNoteId]);
  useEffect(() => {
    const seq = ++request.current; setView(null); setError(''); setLoading(false);
    if (projectId && note) { setLoading(true); void window.nightshift.featureView(projectId, note.id).then(result => { if (seq === request.current) setView(result); }).catch(e => { if (seq === request.current) setError(e.message); }).finally(() => { if (seq === request.current) setLoading(false); }); }
    return () => { request.current++; };
  }, [projectId, note?.id, note?.version]);
  useEffect(() => { setMode('concept'); setEditing(null); setChoose(false); }, [projectId, note?.id]);
  const operate = async (fn: () => Promise<Note>) => {
    const at = contextRef.current; setLoading(true); setError('');
    try { const saved = await fn(); if (at !== contextRef.current) return; setSelected(saved.id); if (projectId) setView(await window.nightshift.featureView(projectId, saved.id)); setEditing(null); setChoose(false); }
    catch (e) { if (at === contextRef.current) setError((e as Error).message); }
    finally { if (at === contextRef.current) setLoading(false); }
  };
  const explain = () => {
    if (!note || !projectId) return;
    if (note.audience !== 'shared') { toast('This feature is private. Share its notebook entry before asking Hana to use it.'); return; }
    const text = `Explain the shared feature “${note.title}” (note ${note.id}) using its Feature Atlas schema and inspected evidence. Separate the concept, actual source observations, simulations and unverified claims. Do not implement or execute anything.\n${note.body}`;
    actions.updateSettings({ selectedAgentId: 'hana' });
    window.dispatchEvent(new CustomEvent('nightshift:compose', { detail: { projectId, agentId: 'hana', text } }));
    localStorage.setItem(`nightshift.draft.${projectId}.hana`, text);
    window.dispatchEvent(new Event('nightshift:agent'));
  };
  const data = view && note && view.note.id === note.id ? view.note : note;
  return <section className="atlas-page" aria-label="Feature Atlas">
    <header className="section-masthead"><div><p className="eyebrow">HANA / FIELD GUIDE · {project?.name}</p><h2>Feature <em>Atlas.</em></h2></div><button className="btn" onClick={() => setChoose(true)} disabled={busy || loading}><Plus size={14} />From a note</button></header>
    <p className="atlas-intro">A place to see how an idea works—and what still needs proving.</p>
    <div className="feature-index" aria-label="Project features">{features.map(n => <button key={n.id} aria-pressed={n.id === note?.id} onClick={() => setSelected(n.id)}>{n.title}<span>{n.audience}</span></button>)}</div>
    {error && <div role="alert" className="atlas-error"><p>{error}</p><button onClick={() => { const n = features.find(n => n.id === selected); if (n && projectId) void operate(() => window.nightshift.featureView(projectId, n.id).then(v => v.note)); }}>Reload current version</button></div>}
    {loading && <p className="atlas-status" role="status">Checking this page…</p>}
    {!data?.feature ? <div className="atlas-empty"><BookOpen size={28} /><h3>The first map starts with a thought.</h3><p>Choose an existing notebook entry. Its privacy, edits and version history stay intact.</p><button className="btn btn-primary" onClick={() => setChoose(true)}>Choose a note</button></div> : <>
      <div className="feature-title"><div><span className="paper-folio">OWNER-DESCRIBED / {data.audience}</span><h3>{data.title}</h3><p>{data.body}</p></div><button className="text-action" onClick={() => setEditing(structuredClone(data))} disabled={busy || loading}>Edit explanation ↗</button></div>
      <div className="sandbox-modes" role="tablist" aria-label="Hana sandbox modes">{modes.map(m => <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)}>{m.name}</button>)}</div>
      <div role="tabpanel" aria-label={modes.find(m => m.id === mode)?.name} className="sandbox-surface" key={`${data.id}:${mode}`}>
        {mode === 'concept' ? <ConceptLab key={data.id + ':' + data.version} feature={data.feature} /> : mode === 'experiment' ? <ExperimentBench key={data.id + ':' + data.version} feature={data.feature} /> : <ImplementationExplorer note={data} freshness={view?.freshness || 'uninspected'} disabled={busy || loading} inspect={() => projectId && void operate(() => window.nightshift.featureInspect(projectId, data.id))} />}
      </div>
      <details className="feature-trail"><summary>Milestones, dependencies & research</summary>
        <p className="evidence-label">Milestone completion is owner-described. A linked test file is not a passed test.</p>
        {data.feature.milestones.length ? <ul>{data.feature.milestones.map(m => <li key={m.id}><b>{m.title}</b> · {m.status}{m.taskId && <span> · {snap.tasks.find(t => t.id === m.taskId)?.title || 'Linked task unavailable'}</span>}</li>)}</ul> : <p>No milestones linked yet.</p>}
        <p>Depends on: {data.feature.dependencies.map(id => notes.find(n => n.id === id)?.title || 'Unavailable feature').join(' · ') || 'Nothing linked'}</p>
        {data.feature.researchNoteIds.map(id => { const r = notes.find(n => n.id === id); return <button className="text-action" key={id} onClick={() => window.dispatchEvent(new CustomEvent('nightshift:notebook', { detail: id }))}>{r?.title || 'Unavailable research'} ↗</button>; })}
        <h4>Known bugs</h4><ul>{data.feature.knownBugs.map((b, i) => <li key={i}>{b}</li>)}</ul><h4>Still unproven</h4><ul>{data.feature.limits.map((b, i) => <li key={i}>{b}</li>)}</ul>
      </details>
      <footer className="feature-footer"><button className="text-action" onClick={explain}>Discuss with Hana ↗</button><button className="text-action" onClick={() => window.dispatchEvent(new CustomEvent('nightshift:notebook', { detail: data.id }))}>Open notebook entry ↗</button><span>No generated code or commands run in this sandbox.</span></footer>
    </>}
    <Dialog open={choose} onOpenChange={setChoose}><DialogContent><DialogHeader><DialogTitle>Give a thought a map</DialogTitle><DialogDescription>Convert a project note into an editable feature explanation. It keeps its current privacy.</DialogDescription></DialogHeader><div className="feature-note-picker">{notes.filter(n => !n.feature).map(n => <button className="task-card" key={n.id} disabled={loading || busy} onClick={() => projectId && void operate(() => window.nightshift.featureCreate(projectId, n.id))}><b>{n.title}</b><span>{n.audience} · v{n.version}</span></button>)}{!notes.some(n => !n.feature) && <p>Create a project notebook entry first.</p>}</div></DialogContent></Dialog>
    {editing?.feature && <FeatureEditor key={`${editing.id}:${editing.version}`} note={editing} notes={notes} open={true} close={() => setEditing(null)} saving={loading || busy} error={error} save={patch => projectId && void operate(() => window.nightshift.featureSave(projectId, editing.id, editing.version, patch))} />}
  </section>;
}

function ConceptLab({ feature }: { feature: FeatureSpec }) {
  const [step, setStep] = useState(0);
  const nodes = feature.flow.nodes;
  const active = nodes[step];
  return <><div className="sandbox-heading"><span className="paper-folio">CONCEPT / NOT VERIFIED IMPLEMENTATION</span><p>{feature.why}</p></div>
    {nodes.length ? <div className="flow-map" aria-label="Feature flowchart">{nodes.map((node, i) => <button key={node.id} aria-pressed={step === i} onClick={() => setStep(i)}><small>{String(i + 1).padStart(2, '0')}</small><b>{node.label}</b><span>{feature.flow.edges.filter(e => e.from === node.id).map(e => nodes.find(n => n.id === e.to)?.label).filter(Boolean).join(' → ') || 'End of this branch'}</span></button>)}</div> : <p>Add steps in Edit explanation to draw the first flow.</p>}
    <div className="walkthrough" aria-label="Step-by-step walkthrough"><span className="eyebrow">WALKTHROUGH {nodes.length ? `${step + 1} / ${nodes.length}` : ''}</span><h4>{active?.label || 'No steps yet'}</h4><p>{feature.steps[step] || 'Describe what happens here in the explanation editor.'}</p><div><button className="btn" aria-label="Previous step" disabled={!nodes.length || step === 0} onClick={() => setStep(s => s - 1)}><ArrowLeft size={15} /></button><button className="btn" aria-label="Next step" disabled={!nodes.length || step >= nodes.length - 1} onClick={() => setStep(s => s + 1)}><ArrowRight size={15} /></button></div></div></>;
}

function ExperimentBench({ feature }: { feature: FeatureSpec }) {
  const e = feature.experiment;
  const [speed, setSpeed] = useState(e.speed);
  const [distance, setDistance] = useState(e.distance);
  const duration = distance / speed;
  return <><div className="sandbox-heading"><span className="paper-folio">SIMULATED / ILLUSTRATIVE TEMPLATE</span><h4>Distance, speed, time.</h4><p>This reusable example explores a constant-speed relationship. It is not measured from your game and does not automatically model this feature.</p></div>
    <div className="parameter-workbench"><label>Distance · units<input aria-label="Simulation distance" type="number" min={0} max={10000} value={distance} onChange={ev => { const n = ev.target.valueAsNumber; if (Number.isFinite(n)) setDistance(Math.min(10000, Math.max(0, n))); }} /></label><label>Speed · units / second <b>{speed.toFixed(1)}</b><input aria-label="Simulation speed" type="range" min={e.minSpeed} max={e.maxSpeed} step={.1} value={speed} onChange={ev => setSpeed(ev.target.valueAsNumber)} /></label><output aria-label="Simulated travel time"><strong>{duration.toFixed(2)}</strong><span>simulated seconds</span></output></div>
    <div className="comparison-track"><div style={{ width: `${Math.min(100, duration / Math.max(1, distance / e.minSpeed) * 100)}%` }} /></div><p className="evidence-label">Formula: time = distance ÷ speed. No acceleration, collisions or engine timing. Baseline: {(e.distance / e.speed).toFixed(2)} seconds using the saved settings.</p>
  </>;
}

function ImplementationExplorer({ note, freshness, disabled, inspect }: { note: Note; freshness: FeatureView['freshness']; disabled: boolean; inspect: () => void }) {
  return <><div className="sandbox-heading"><span className="paper-folio">SOURCE OBSERVATIONS / {freshness.replaceAll('-', ' ')}</span><h4>Follow the actual files.</h4><p>Read-only inspection of explicitly linked files inside the selected, authorized project. Source observations do not prove that a feature works or a test passed.</p></div><button className="btn" onClick={inspect} disabled={disabled || !note.feature?.files.length}><RefreshCw size={14} />Check linked files</button>
    {freshness === 'needs-revalidation' && <p className="atlas-error" role="status">A linked file changed, disappeared, or belongs to a different project root. Revalidate before relying on this explanation.</p>}
    {!note.feature?.files.length && <p className="mt-5 text-muted-foreground">Link project-relative source or test files in Edit explanation.</p>}
    {note.feature?.files.map(file => { const result = note.featureInspection?.files.find(f => f.path === file.path); return <details className="source-observation" key={file.path}><summary>{file.path}<span>{file.kind} · {result?.status || 'not inspected'}</span></summary>{result ? <><p className="evidence-label">{new Date(result.checkedAt).toLocaleString()} · {result.size ?? '—'} bytes · {result.status === 'changed' ? 'Changed since the previous hash check' : 'Observed, not executed'}</p>{result.error ? <p role="status">{result.error}</p> : <><code className="source-hash">SHA-256 {result.sha256}</code>{file.kind==='asset'?<p className="evidence-label">Asset fingerprint only. No binary content was interpreted.</p>:<pre>{result.excerpt}</pre>}<small>Excerpt capped at 4,000 characters. No code was executed.</small></>}</> : <p>Use Check linked files to inspect this reference.</p>}</details>; })}
  </>;
}

function FeatureEditor({ note, notes, open, close, saving, save, error }: { note: Note; notes: Note[]; open: boolean; close: () => void; saving: boolean; error:string; save: (patch: { title: string; body: string; feature: FeatureSpec }) => void }) {
  const f = note.feature!;
  const [title, setTitle] = useState(note.title), [body, setBody] = useState(note.body), [why, setWhy] = useState(f.why), [steps, setSteps] = useState(f.steps.join('\n'));
  const [sources, setSources] = useState(f.files.filter(r => r.kind === 'source').map(r => r.path).join('\n')), [tests, setTests] = useState(f.files.filter(r => r.kind === 'test').map(r => r.path).join('\n'));
  const [assets, setAssets] = useState(f.files.filter(r => r.kind === 'asset').map(r => r.path).join('\n'));
  const [clientError,setClientError] = useState('');
  const [bugs, setBugs] = useState(f.knownBugs.join('\n')), [limits, setLimits] = useState(f.limits.join('\n'));
  const [dependencies, setDependencies] = useState(f.dependencies), [research, setResearch] = useState(f.researchNoteIds), [milestones, setMilestones] = useState(f.milestones);
  const toggle = (ids: string[], id: string) => ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id];
  return <Dialog open={open} onOpenChange={value => !value && close()}><DialogContent><DialogHeader><DialogTitle>Edit the explanation</DialogTitle><DialogDescription>Owner-described intent. Saving does not implement the feature or validate its behavior.</DialogDescription></DialogHeader><form className="feature-edit-form" onSubmit={event => { event.preventDefault(); const entries = lines(steps); if(entries.length>12){setClientError('Use up to twelve steps in this walkthrough.');return;}setClientError(''); save({ title, body, feature: { ...f, why, steps: entries, flow: JSON.stringify(entries)===JSON.stringify(f.steps)?f.flow:{ nodes: entries.map((label, i) => ({ id: 's' + i, label:label.slice(0,180) })), edges: entries.slice(1).map((_, i) => ({ from: 's' + i, to: 's' + (i + 1) })) }, files: [...lines(sources).map(path => ({ path, kind: 'source' as const })), ...lines(tests).map(path => ({ path, kind: 'test' as const })),...lines(assets).map(path => ({ path, kind: 'asset' as const }))], knownBugs: lines(bugs), limits: lines(limits), dependencies, researchNoteIds: research, milestones } }); }}>
    <label>Feature name<input className="field" aria-label="Feature name" required maxLength={160} value={title} onChange={e => setTitle(e.target.value)} /></label><label>What it does<textarea className="field" aria-label="Feature description" rows={3} maxLength={16000} value={body} onChange={e => setBody(e.target.value)} /></label><label>Why it exists<textarea className="field" aria-label="Feature purpose" rows={2} maxLength={2000} value={why} onChange={e => setWhy(e.target.value)} /></label><label>How it works · one step per line, up to 12<textarea className="field" aria-label="Feature steps" rows={4} value={steps} onChange={e => setSteps(e.target.value)} /></label>
    <details><summary>Files, milestones & related knowledge</summary><label>Source paths<textarea className="field" aria-label="Feature source files" rows={2} value={sources} onChange={e => setSources(e.target.value)} placeholder="src/player.gd" /></label><label>Test paths<textarea className="field" aria-label="Feature test files" rows={2} value={tests} onChange={e => setTests(e.target.value)} placeholder="tests/player.test.gd" /></label><label>Asset paths<textarea className="field" aria-label="Feature asset files" rows={2} value={assets} onChange={e=>setAssets(e.target.value)} placeholder="art/player.png"/></label><p className="evidence-label">Project-relative paths only. No secrets, binary files or files over 1 MB.</p><h4>Dependencies</h4>{notes.filter(n => n.feature && n.id !== note.id).map(n => <label className="checkbox-label" key={n.id}><input type="checkbox" checked={dependencies.includes(n.id)} onChange={() => setDependencies(toggle(dependencies, n.id))} />{n.title}</label>)}<h4>Research</h4>{notes.filter(n => n.research).map(n => <label className="checkbox-label" key={n.id}><input type="checkbox" checked={research.includes(n.id)} onChange={() => setResearch(toggle(research, n.id))} />{n.title}</label>)}<h4>Milestones · owner-described</h4>{milestones.map((m, i) => <div className="milestone-editor" key={m.id}><input className="field" aria-label={`Milestone ${i + 1}`} value={m.title} onChange={e => setMilestones(all => all.map((item, index) => index === i ? { ...item, title: e.target.value } : item))} /><select aria-label={`Milestone ${i + 1} status`} className="field" value={m.status} onChange={e => setMilestones(all => all.map((item, index) => index === i ? { ...item, status: e.target.value as typeof m.status } : item))}><option value="planned">Planned</option><option value="in-progress">In progress</option><option value="done">Done</option></select><button type="button" aria-label={`Remove milestone ${i + 1}`} onClick={() => setMilestones(all => all.filter((_, index) => index !== i))}><X size={14} /></button></div>)}<button type="button" className="text-action" disabled={milestones.length >= 12} onClick={() => setMilestones(all => [...all, { id: crypto.randomUUID(), title: 'Next milestone', status: 'planned' }])}>Add milestone +</button></details>
    <details><summary>Known bugs & limits</summary><label>Known bugs<textarea className="field" aria-label="Feature known bugs" rows={2} value={bugs} onChange={e => setBugs(e.target.value)} /></label><label>What remains incomplete<textarea className="field" aria-label="Feature limitations" rows={2} value={limits} onChange={e => setLimits(e.target.value)} /></label></details>{(error||clientError)&&<p role="alert" className="atlas-error">{clientError||error}</p>}<div className="feature-edit-actions"><button type="button" className="btn" onClick={close}>Cancel</button><button className="btn btn-primary" disabled={saving}><Check size={14} />Save explanation</button></div>
    </form></DialogContent></Dialog>;
}
