import { useEffect, useRef, useState, type ReactNode } from "react";
import { Grip, PanelRightClose, PanelRightOpen, RotateCcw, X } from "lucide-react";
import { useStudio } from "@/lib/studio/store";

type Point = { x: number; y: number };
const initialPosition = (): Point => ({ x: Math.max(230, window.innerWidth - 350), y: 104 });
const contain = (point: Point): Point => ({ x: Math.max(12, Math.min(point.x, window.innerWidth - 332)), y: Math.max(76, Math.min(point.y, window.innerHeight - 180)) });

export function FloatingPanel({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const { settings, actions } = useStudio();
  const [position, setPosition] = useState<Point>(() => contain(settings.panelPosition ?? initialPosition()));
  const [dragging, setDragging] = useState(false);
  const pointRef = useRef(position);
  const drag = useRef<{ pointer: number; x: number; y: number; origin: Point } | null>(null);
  const docked = settings.panelDocked ?? false;
  const move = (point: Point, persist = false) => {
    const next = contain(point); pointRef.current = next; setPosition(next);
    if (persist) actions.updateSettings({ panelPosition: next });
  };
  useEffect(() => {
    const resize = () => move(pointRef.current);
    window.addEventListener("resize", resize); return () => window.removeEventListener("resize", resize);
  }, []);
  const reset = () => { move(initialPosition(), true); actions.updateSettings({ panelDocked: false }); };
  return <aside aria-label={title} className={`floating-inspector ${docked ? "is-docked" : ""} ${dragging ? "is-dragging" : ""}`} style={docked ? undefined : { left: position.x, top: position.y }}>
    <div className="inspector-heading"><button type="button" className="inspector-grip" aria-label={`Move ${title}`} title="Drag to move. Arrow keys move, Home resets, Enter docks."
      onPointerDown={(event) => { if (event.button !== 0 || docked) return; drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, origin: pointRef.current }; event.currentTarget.setPointerCapture(event.pointerId); setDragging(true); }}
      onPointerMove={(event) => { const d = drag.current; if (d && event.pointerId === d.pointer) move({ x: d.origin.x + event.clientX - d.x, y: d.origin.y + event.clientY - d.y }); }}
      onPointerUp={(event) => { if (!drag.current) return; drag.current = null; setDragging(false); event.currentTarget.releasePointerCapture(event.pointerId); actions.updateSettings({ panelPosition: pointRef.current }); }}
      onPointerCancel={() => { drag.current = null; setDragging(false); }}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 48 : 16;
        const keys: Record<string, Point> = { ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 }, ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step } };
        const offset = keys[event.key];
        if (offset) { event.preventDefault(); actions.updateSettings({ panelDocked: false }); move({ x: position.x + offset.x, y: position.y + offset.y }, true); }
        if (event.key === "Home") { event.preventDefault(); reset(); }
        if (event.key === "Enter") { event.preventDefault(); actions.updateSettings({ panelDocked: !docked }); }
      }}><Grip className="h-4 w-4" /><span>{title}</span></button>
      <button className="icon-button" title="Reset panel position" aria-label="Reset panel position" onClick={reset}><RotateCcw className="h-3.5 w-3.5" /></button>
      <button className="icon-button" title={docked ? "Float panel" : "Dock panel"} aria-label={docked ? "Float panel" : "Dock panel"} onClick={() => actions.updateSettings({ panelDocked: !docked })}>{docked ? <PanelRightOpen className="h-4 w-4" /> : <PanelRightClose className="h-4 w-4" />}</button>
      <button className="icon-button" title="Close context" aria-label="Close context" onClick={onClose}><X className="h-4 w-4" /></button></div>
    <div className="inspector-body">{children}</div>
  </aside>;
}
