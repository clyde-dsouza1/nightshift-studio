# Nightshift implementation progress

Updated: 2026-10-24. Source of truth: [Master handoff 2026-10-24](docs/MASTER-HANDOFF-2026-10-24.md). This roadmap supersedes conflicting older phase/personality/UI instructions. Historical phase reports remain historical; their numbers are not renamed. Nagi remains Nagi and existing records are retained.

## Run boundaries

- Work in this existing Electron app; no replacement project or database framework.
- Preserve local data, private notes, credentials, native approvals, and the working Codex repair.
- Keep at least 15% usage available; start wrapping up near 20% remaining. No execution after this session ends and no recurring automation.
- Owner authorized at most 12 bounded live Codex turns for this run. Offline tests make no inference calls. Record each live turn used. No additional paid service spending is authorized.
- Git checkpoints per verified increment. Do not include credentials, user data or ignored test fixtures.

## Phase 0 — grounded audit (complete)

Baseline: v0.12.1, clean tracked checkout, Electron 45 + React/TypeScript/Vite; Node built-in SQLite for local records, generated readable memory, encrypted OS-backed credential vault. No Nightshift sign-in required. Existing Codex app-server adapter works for live text/structured replies/project reads (prior release evidence); OpenAI/Anthropic text adapters exist. Model catalog discovery exists; routing is only a manually selected main/fast pair. No cost/capability registry yet.

Existing Studio Engine stores task/context snapshots, lifecycle events, interrupted recovery and owner-review evidence. Team Room performs bounded explicit reviews (Aki → up to two specialists → Aki); it does not automatically collaborate on assigned tasks or produce a verified deliverable. Research retrieves bounded public sources and records actual provenance. Blender fixed tools and engine-folder detection exist, not live engine editor bridges. Feature Atlas uses private/versioned notes with bounded source observations and illustrative simulation.

Four main conversations and eleven named roles exist. Prompt conflicts: game-only charter, Hana as secretary, thin Aki identity, legacy profanity/intensity/Reina manner controls, Nagi task prompts drifting into plans. New identities and stable voice contracts are not yet implemented at audit. Existing line-art portraits/stickers are usable; no new model sheets/chibi production assets yet. Current cut-paper UI retains a literal binding and game-only wording. Motion exists with reduced-motion support; no three-direction study yet.

Dependencies needed for the first increments are already installed; no new framework/download needed. Real filesystem writes must remain host-owned or explicitly authorized; model assertions never establish verification. Native read-only sandbox does not prevent every OS read. Source retrieval has public-network containment. Credential/API spending remains separate from subscription availability.

Baseline verification executed: `npm test` — 68/68 pass. Baseline version/framework/runtime checked in the real source.

## Active milestones

1. Phase 1: shared identities, voice contracts/examples, remove contradictory tone controls; offline contract tests plus bounded live voice samples.
2. Phase 2/4: additive durable approvals/handoffs/artifacts/evidence and specialist capability contracts using existing task/event records.
3. Phase 3: automatic Studio Room for assigned work; bounded real contributions, host-created artifact, verification, interruption and history. No inferred approval for game/project writes.
4. Phase 5: actual discovered model registry, capability/availability uncertainty, routing decisions and bounded usage records; no invented model IDs/prices.
5. Phase 10: optional general-purpose project type, mixed workflows and shared context, backward-compatible existing projects.
6. Phases 7/8: Reina's three distinct editable studies and a working directional navigation prototype, with actual screenshots/critique/accessibility checks.
7. Continue next actionable increment once each checkpoint passes. Later integrated tools, production redesign and character model sheets depend on evidence from these foundations.

## Current state and next action

Phase 1 and Phase 2/4 implementations and UI studies are delegated to scoped specialists. Root is integrating general-purpose project metadata and the Studio Room pipeline. No live turns used yet in this run. Next concrete action: finish project types, integrate completed identity/engine modules, then exercise the real task → room → specialist → artifact → verification slice.
