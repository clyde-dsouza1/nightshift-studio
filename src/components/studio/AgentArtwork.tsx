import { useId } from 'react';
import { useStudio } from '@/lib/studio/store';
const PORTRAITS = new Set(['aki', 'hana', 'nagi', 'reina']);
// SVG masking removes white paper and tints the original ink with the active theme.
// The authored source PNG stays untouched.
export function AgentArtwork({ agentId, className = '' }: { agentId: string; className?: string }) {
  const { settings } = useStudio();
  const id = useId().replace(/:/g, '');
  const replacement = settings.artOverrides?.[agentId];
  if (replacement) return <div aria-hidden="true" className={`agent-artwork custom-agent-artwork ${className}`} style={{ maskImage: `url("${replacement}")`, WebkitMaskImage: `url("${replacement}")` }} />;
  if (!PORTRAITS.has(agentId)) return null;
  return <svg viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={`agent-artwork gesture-portrait ${className}`} data-agent={agentId}>
    <defs>
      <filter id={`${id}-ink`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -.2126 -.7152 -.0722 0 1" /></filter>
      <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024" style={{ maskType: 'alpha' }}><image href={`./art/gesture/${agentId}-portrait.png`} width="1536" height="1024" filter={`url(#${id}-ink)`} /></mask>
    </defs>
    <rect width="1536" height="1024" fill="currentColor" mask={`url(#${id}-mask)`} />
  </svg>;
}
