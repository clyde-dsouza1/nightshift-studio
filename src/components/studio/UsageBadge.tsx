import { useCallback, useEffect, useRef, useState } from "react";

export type UsageSnapshot = {
 windows: { label: string; remainingPercent: number | null; resetAt: number | null; durationMins: number | null }[];
 observedAt: number;
 error?: string;
};
type UsageBridge = { usageStatus?: () => Promise<UsageSnapshot> };
const percent = (value: number) => `${Math.round(value)}%`;
function resetLabel(seconds: number | null) {
 if (seconds === null) return "Reset time unavailable";
 const date = new Date(seconds * 1000);
 return Number.isNaN(date.getTime()) ? "Reset time unavailable" : `Resets ${date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}`;
}

export function UsageBadge() {
 const [snapshot, setSnapshot] = useState<UsageSnapshot | null>(null);
 const [loading, setLoading] = useState(false);
 const alive = useRef(false), pending = useRef(false);
 const refresh = useCallback(async () => {
  if (pending.current) return;
  const bridge = window.nightshift as typeof window.nightshift & UsageBridge;
  if (!bridge?.usageStatus) { if (alive.current) setSnapshot({ windows: [], observedAt: Date.now(), error: "Usage is unavailable in this connection." }); return; }
  pending.current = true; if (alive.current) setLoading(true);
  try { const next = await bridge.usageStatus(); if (alive.current) setSnapshot(next); }
  catch { if (alive.current) setSnapshot({ windows: [], observedAt: Date.now(), error: "Could not read account usage. Try refreshing." }); }
  finally { pending.current = false; if (alive.current) setLoading(false); }
 }, []);
 useEffect(() => {
  alive.current = true; void refresh();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const unsubscribe = window.nightshift?.onRuntime(event => {
   if (event.type !== "completed") return;
   clearTimeout(timer); timer = setTimeout(() => { void refresh(); }, 500);
  });
  return () => { alive.current = false; clearTimeout(timer); unsubscribe?.(); };
 }, [refresh]);
 const known = (snapshot?.windows ?? []).map(w => w.remainingPercent).filter((n): n is number => n !== null && Number.isFinite(n));
 const remaining = known.length ? Math.min(...known) : null;
 return <details className="relative popover-menu usage-badge">
  <summary className="btn btn-ghost text-xs cursor-pointer" aria-label="Usage and limits">{remaining === null ? "Usage unavailable" : `Usage ${percent(remaining)}`}</summary>
  <div className="menu-surface absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] space-y-3 p-4" role="region" aria-label="Account usage details">
   <div className="flex items-center justify-between gap-3"><b className="text-sm">Codex allowance</b><button type="button" className="btn btn-ghost text-xs" aria-label="Refresh usage" disabled={loading} onClick={() => { void refresh(); }}>{loading ? "Checking…" : "Refresh"}</button></div>
   <p className="text-xs text-muted-foreground">Account allowance remaining. Shared across Codex, not just this project.</p>
   {snapshot?.windows.length ? snapshot.windows.map((window, index) => <div key={`${window.label}-${index}`} className="space-y-1">
    <div className="flex justify-between gap-3 text-sm"><span>{window.label}</span><b>{window.remainingPercent === null ? "Unavailable" : `${percent(window.remainingPercent)} remaining`}</b></div>
    <p className="text-xs text-muted-foreground">{resetLabel(window.resetAt)}</p>
   </div>) : <p className="text-sm">{snapshot?.error || (loading ? "Reading account limits…" : "No usage windows were supplied.")}</p>}
   <p className="text-xs text-muted-foreground">Exact tokens remaining and monetary cost are unavailable.</p>
   {snapshot && <p className="text-xs text-muted-foreground">Checked {new Date(snapshot.observedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</p>}
  </div>
 </details>;
}
