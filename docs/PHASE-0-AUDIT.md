# Phase 0 — inspected architecture and inventory

Inspected 2026-10-22. Existing Electron 45 Windows app; React 19/TypeScript/Vite frontend. No rebuild or database replacement needed. Working tree was clean before this phase.

## Architecture

- `desktop/main.cjs`: Electron lifecycle, validated IPC sender, window isolation, native file dialogs, backup on launch/exit.
- `desktop/preload.cjs`: restricted renderer bridge; no renderer Node integration.
- `src/lib/studio/store.tsx`: React state/actions; repository adapter persists records through IPC.
- `desktop/store.cjs`: SQLite WAL record storage, authorized project roots, JSON backups, Markdown shared memory mirrors and event JSONL. Private notes excluded from agent context.
- `desktop/runtime.cjs`: Codex app-server adapter, scoped local execution, approval dialogs, cancellation, API text inference, structured Hana reviews.
- `desktop/providers.cjs`: OpenAI/Anthropic adapters; Windows encrypted credential vault separate from records.
- `desktop/team.cjs`: sequential bounded review, up to four calls, actual specialist replies and handoffs persisted separately.
- `desktop/roles.cjs`: shared charter plus individual voice; now uses centralized language composer.
- `desktop/integrations.cjs`, `blender_worker.py`: engine descriptor detection and fixed Blender actions; not a live editor connection.
- Source control: Git/GitHub repository and CI exist. In-app Git checkpoints, diffs and rollback are not implemented.

## Requirement inventory

| Area | Inspected status |
|---|---|
| Desktop shell, project switching, dark themes | Implemented |
| SQLite records, restart persistence, backups, readable memory | Implemented; structured search/retrieval remains limited |
| Codex inspection/implementation | Implemented; execution scoped and approval-gated |
| API conversations and protected keys | Implemented adapters; real provider inference not revalidated in this phase |
| Aki orchestration/model routing | Partial: bounded reviews and configured lighter model, no evaluated routing profiles |
| Hana notebook/milestones | Partial: manual editable notes/checklists, versioned reviews and proposals; conversation-to-plan and dependency graph absent |
| Nagi | Phase 1 adds identity, conversation access, artwork and language preferences; research/deep dive/idea handoff deferred to Phase 4 |
| Three primary chats with specialists beneath | Not implemented; existing specialist conversations retained to preserve history/access |
| Personality/language controls | Added in Phase 1; centralized prompt configuration, no response text replacement |
| Midnight Sketchbook navigation/motion/focus | Not implemented; existing themes and reduced motion available |
| Task/handoff/event contracts | Partial: persisted records exist; task state and verification evidence need expansion |
| Research engine/citations/inspiration trails | Not implemented |
| Feature Atlas / safe interactive sandbox | Not implemented |
| Unity/Unreal/Godot | Partial: folder/descriptor detection, no live editor bridge |
| Blender | Partial: fixed tools; requires installed Blender, no arbitrary agent scene manipulation |
| Usage and cost | Not implemented as a visible meter |
| Git tooling, durable workers, parallel isolated work | Not implemented |
| Voice, capture, global shortcuts, floating companion, mobile | Not implemented |
| Figma/Lovable | Original UI/prototype provenance; no runtime dependency or live sync |

## Risks and next boundaries

JSON record schema is flexible rather than a fully migrated relational domain. Expand validated contracts incrementally. Current tasks have coarse queued/stopped/done status; done must not be treated as verified. Closing the app stops runtime work; no durable background execution. Context is bounded, not exhaustive memory. Keep secrets outside project memory. Avoid parallel writes until isolated workspaces exist.

The full supplied vision is preserved in MASTER-SPEC-v2.md. Pixel is now named Nagi; the original document remains verbatim for provenance. Start Phase 2 with a small coherent visual foundation, not every dashboard at once.
