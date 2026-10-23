import { useEffect, useRef, useState } from 'react';
import { useStudio } from '@/lib/studio/store';
type Reaction = { agentId: string; cell: number; label: string };
const ratios: Record<string, string> = { aki: '1312 / 1199', hana: '1312 / 1199', nagi: '1222 / 1287', reina: '1536 / 1024' };
export function AgentReaction({ agentId }: { agentId: string }) {
  const { settings, snap, projectId } = useStudio();
  const previous = useRef({ context: '', messageId: '' });
  const [reaction, setReaction] = useState<Reaction | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    setReaction(null);
    const receive = (event: Event) => {
      const next = (event as CustomEvent<Reaction>).detail;
      if (!next || next.agentId !== agentId || !ratios[agentId]) return;
      setReaction(next); clearTimeout(timer);
      timer = setTimeout(() => setReaction(null), 3200);
    };
    window.addEventListener('nightshift:reaction', receive);
    return () => { clearTimeout(timer); window.removeEventListener('nightshift:reaction', receive); };
  }, [agentId]);
  useEffect(() => {
    const context = `${projectId}:${agentId}`;
    const latest = snap.messages.filter(message => message.projectId === projectId && message.agentId === agentId && message.role === 'agent').at(-1);
    if (previous.current.context === context && latest && latest.id !== previous.current.messageId) {
      const detail: Reaction | null = agentId === 'aki' ? { agentId, cell: 0, label: 'A thought to try.' }
        : agentId === 'nagi' ? { agentId, cell: 3, label: 'Your turn.' }
        : agentId === 'hana' && latest.notebookDraft ? { agentId, cell: 0, label: 'Worth keeping?' }
        : agentId === 'reina' && latest.artDraft ? { agentId, cell: 0, label: 'A direction to consider.' } : null;
      if (detail) window.dispatchEvent(new CustomEvent('nightshift:reaction', { detail }));
    }
    previous.current = { context, messageId: latest?.id ?? '' };
  }, [snap.messages, projectId, agentId]);
  if (!reaction || settings.hideArtwork || settings.focusMode) return null;
  return <div className="agent-reaction" role="status"><div className="reaction-ink" aria-hidden="true" style={{ aspectRatio: ratios[agentId], backgroundImage: `url(./art/gesture/${agentId}-stickers.png)`, backgroundPosition: `${reaction.cell % 2 ? 100 : 0}% ${reaction.cell > 1 ? 100 : 0}%` }} /><span>{reaction.label}</span></div>;
}
