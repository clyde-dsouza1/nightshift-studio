import { useState } from 'react';
import { Check, ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import type { Message } from '@/lib/studio/model';
import { useStudio } from '@/lib/studio/store';
export function HanaDraft({ message }: { message: Message }) {
  const { projectId, actions, busy } = useStudio();
  const [saving, setSaving] = useState(false);
  if (!message.notebookDraft || message.notebookDeclined) return null;
  const atlas=async()=>{if(!projectId||!message.notebookNoteId)return;try{await window.nightshift.featureCreate(projectId,message.notebookNoteId);window.dispatchEvent(new CustomEvent("nightshift:atlas",{detail:message.notebookNoteId}));}catch(e){toast.error((e as Error).message);}};
  if (message.notebookNoteId) return <div className="hana-confirmation is-kept"><Check size={13} /><span>Kept in your studio notebook.</span><button onClick={() => window.dispatchEvent(new CustomEvent('nightshift:notebook', { detail: message.notebookNoteId }))}>Open notebook <ArrowUpRight size={12} /></button><button onClick={()=>void atlas()} disabled={busy}>Explain visually ↗</button></div>;
  return <div className="hana-confirmation" aria-label="Notebook confirmation">
    <span className="sr-only">Keep this in your studio notebook?</span>
    <button className="confirm-write" disabled={busy || saving} onClick={async () => {
      if (!projectId) return;
      setSaving(true);
      try {
        await window.nightshift.acceptNotebookOffer(projectId, message.id);
        window.dispatchEvent(new CustomEvent('nightshift:reaction', { detail: { agentId: 'hana', cell: 3, label: 'Kept. Nice and tidy.' } }));
      } catch (error) { toast.error((error as Error).message); }
      finally { setSaving(false); }
    }}>{saving ? 'Writing…' : 'Write to notebook'}</button>
    <button disabled={busy || saving} onClick={() => actions.declineNotebookOffer(message.id)}>Not now</button>
  </div>;
}
