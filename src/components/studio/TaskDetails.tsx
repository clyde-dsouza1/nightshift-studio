import { useState } from "react";
import { toast } from "sonner";
import { useStudio } from "@/lib/studio/store";
import type { Task } from "@/lib/studio/model";
import { DialogHeader,DialogTitle,DialogDescription } from "@/components/ui/dialog";
import {ArtifactViewer} from './ArtifactViewer';
export function TaskDetails({ task }: {task:Task}) {
 const {actions,busy}=useStudio();const [evidence,setEvidence]=useState("");const [saving,setSaving]=useState(false);
 const execution=task.schemaVersion===1;
 return <><DialogHeader><DialogTitle>{task.title}</DialogTitle><DialogDescription>{task.status} · {execution ? task.verification==='owner-reviewed'?'Owner reviewed':'Unverified' : 'Planning record'} · {new Date(task.createdAt).toLocaleString()}</DialogDescription></DialogHeader>
 <div className="max-h-[58vh] space-y-4 overflow-y-auto">
  <p className="whitespace-pre-wrap text-sm">{task.detail}</p>
  {task.error && <p role="alert" className="text-sm text-peach">{task.error}</p>}
  {!!task.operations?.length && <details className="advanced-settings"><summary>Recorded tool activity ({task.operations.length})</summary><ul className="mt-3 space-y-2 text-xs text-muted-foreground">{task.operations.map((op,index)=><li key={index}>{op.type} · {op.state}{op.exitCode!==undefined?` · exit ${op.exitCode}`:""} · {new Date(op.recordedAt).toLocaleTimeString()}</li>)}</ul><p className="mt-2 text-xs">Runtime events confirm tool activity, not gameplay correctness. Commands and file contents are omitted.</p></details>}
  {task.result && <section className="panel p-4"><p className="eyebrow mb-2">Recorded result · {task.result.model ?? "studio"}</p><p className="whitespace-pre-wrap text-sm">{task.result.text}</p></section>}
  {!!task.artifacts?.length&&<section><p className="eyebrow">Actual deliverables</p>{task.artifacts.map(a=><div key={a.id}><ArtifactViewer taskId={task.id} artifactId={a.id} label={a.name}/></div>)}</section>}
  {task.handoff && <details className="advanced-settings"><summary>Hana's original handoff</summary><p className="mt-3 text-xs text-muted-foreground">Note v{task.handoff.originalNote.version} · proposal only, not execution approval</p><p className="mt-2 whitespace-pre-wrap text-sm">{task.handoff.originalNote.body}</p><p className="mt-2 text-sm">Acceptance: {task.handoff.proposal.acceptance || "Not supplied"}</p></details>}
  {execution && <><p className="text-xs text-muted-foreground">A completed turn does not prove the feature works. Record what you checked; owner review is separate from automated test evidence.</p>{task.evidence?.map(e=><p key={e.id} className="panel p-3 text-sm">{e.source==='owner'?'Owner review: '+e.text:'File observation: '+e.status+' — '+e.limitations}</p>)}{task.status==='completed' && <details className="advanced-settings"><summary>Record your review</summary><textarea className="field mt-3" aria-label="Task review evidence" placeholder="What did you check, and what happened?" value={evidence} onChange={e=>setEvidence(e.target.value)}/><button className="btn mt-2" disabled={!evidence.trim()||saving||busy} onClick={async()=>{setSaving(true);try{await window.nightshift.reviewTask(task.id,evidence);setEvidence("");toast.success("Owner review recorded.");}catch(error){toast.error((error as Error).message);}finally{setSaving(false);}}}>Save review evidence</button></details>}</>}
 </div>
 {!execution && <div className="flex justify-end gap-2"><button className="btn" disabled={task.status!=="queued"} onClick={()=>actions.updateTask(task.id,"stopped")}>Stop</button><button className="btn" disabled={task.status==="queued"} onClick={()=>actions.updateTask(task.id,"queued")}>Re-queue</button><button className="btn" disabled={task.status==="done"} onClick={()=>actions.updateTask(task.id,"done")}>Mark planning record done</button></div>}
 </>;
}
