import { toast } from 'sonner';
import type { Message } from '@/lib/studio/model';
import { useStudio } from '@/lib/studio/store';
export function NagiIdea({message}:{message:Message}){
 const {actions,busy}=useStudio(),idea=message.ideaCapture;
 const save=()=>void actions.saveNagiIdea(message.id).then(()=>toast.success('Idea saved in your notebook.')).catch(error=>toast.error(error.message));
 if(idea)return <details className="team-message-meta nagi-working-thought"><summary>Working thought · {idea.status==='delivered'?'passed to Hana':'ready for Hana'}</summary><p className="font-bold">{idea.title}</p><p>{idea.summary}</p>{idea.questions.length>0&&<ul>{idea.questions.map((q,i)=><li key={i}>{q}</li>)}</ul>}<p>Hana receives this in her next conversation. Your notebook changes only when you ask.</p><button className="btn btn-ghost text-xs" disabled={busy} onClick={save}>Save idea</button></details>;
 return <div className="idea-actions"><button disabled={busy} onClick={save}>Save idea</button><button disabled={busy} onClick={()=>void actions.saveNagiIdea(message.id,true).catch(error=>toast.error(error.message))}>Plan with Hana</button></div>;
}
