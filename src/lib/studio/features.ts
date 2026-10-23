export interface FeatureSpec {
  schemaVersion: 1;
  why: string;
  steps: string[];
  milestones: { id: string; title: string; status: 'planned' | 'in-progress' | 'done'; taskId?: string }[];
  dependencies: string[];
  files: { path: string; kind: 'source' | 'test' | 'asset' }[];
  researchNoteIds: string[];
  knownBugs: string[];
  limits: string[];
  flow: { nodes: { id: string; label: string }[]; edges: { from: string; to: string }[] };
  experiment: { type: 'travel-time'; distance: number; speed: number; minSpeed: number; maxSpeed: number };
}
export interface FeatureInspection {
  schemaVersion: 1;
  rootHash: string;
  checkedAt: number;
  files: { path: string; kind: string; status: 'observed' | 'changed' | 'unavailable'; sha256?: string; size?: number; checkedAt: number; excerpt?: string; error?: string }[];
}
export type FeatureView = { note: import('./model').Note; freshness: 'uninspected' | 'observed' | 'needs-revalidation' | 'unavailable' };
