# Nightshift Studio

A local-first Windows creative and development studio for software, research, games, writing, art, audio and mixed projects. Talk to Aki, keep suggestions with Hana, and bring specialists into a separate team conversation. The default workspace has four destinations: **Desk, Notebook, Studio Room, Project library**. Other tools appear when needed.

The primary collaborators are **Aki, Hana, Nagi and Reina**. Nagi's name is canonical; imported documents calling her Pixel do not rename her. The current roadmap is [Master handoff 2026-10-24](docs/MASTER-HANDOFF-2026-10-24.md); earlier phase reports remain historical. [NIGHTSHIFT_PROGRESS.md](NIGHTSHIFT_PROGRESS.md) records actual checkpoints and the next action. The v3 handoff is an additive reference; the [Reina audit](docs/REINA-ADDITION-AUDIT.md) records verified coverage and dependencies, and [Reina results](docs/REINA-RESULTS.md) describes her working capabilities and remaining limits.

## Use the app

The installed app updates from the private GitHub release feed: it checks on startup, downloads available updates and installs on normal quit. Settings → App updates shows status and offers an explicit restart. A first installation can use the latest private GitHub release. Packaged installers are excluded from source control. This development build is unsigned.

1. Create a project in the project menu. Choose its real folder with Browse or Settings → Tools. Typed/imported paths do not grant access.
2. Talk to Aki. Discuss inspects without project writes; Implement confirms the task and works in the selected folder through Codex. Native approvals/tool events and the actual result automatically appear in a task-linked room.
3. Aki, Hana, Nagi and Reina have separate chats in the department rail. Switch other specialists in the conversation header, or start with `@hana`, `@rika`, `@mei`, etc. Tools → Check another chat opens same-project history read-only.
4. Nagi can capture a useful working thought inside her normal reply. It stays outside the notebook and reaches Hana on your next conversation with her, without a background AI call or manual routing. Talk ideas through with Hana. She can offer a notebook draft; accept it or directly ask her to write. Drafts remain private and editable. Sharing and approving direction are separate actions. Shared notes can also receive Hana's review; an offline checklist remains available.
5. Studio Room is a persistent group conversation. Mention `@nagi`, `@reina`, `@hana`, or `@aki` to choose the real speaker; `@everyone` invites all four. Follow-ups stay in the same room. Updates can arrive during replies; unanswered updates remain visibly pending. Each owner turn permits at most four actual replies, with no automatic chain of follow-on turns. Enter sends and Shift+Enter adds a line.
6. Assign a bounded draft task with `/task your brief` (including in the room), or Bring this to the team. Aki selects a specialist, a second department reviews, a real text deliverable is written to studio storage, and the actual file hash is recorded. View the deliverable from the room. This does not approve changes to project files.
7. Switch dark themes from the header palette. Artwork, motion, models and credentials live in Settings. The header usage badge reads actual shared Codex allowance/reset times; unavailable values and exact token balances are not invented.
8. Use Tools → Research in the conversation header, or `/research your question`. Codex can discover sources; API connections need supplied URLs. Source-backed interpretations, suggestions and limitations save to a shared project note. Details stay collapsed until opened; private/archived notes stop entering future research context.
9. Open Notebook → Feature Atlas, or Explain visually on a kept Hana note. Explore a concept flow/walkthrough, inspect explicitly linked source files, or try a clearly labelled parameter simulation. See [Phase 7 results and limits](docs/PHASE-7-RESULTS.md).

## Implemented

- Native Windows app with bundled fonts/assets and persistent local data.
- Multiple projects, conversations, notes/versions, checklists, briefs, tasks and approved decisions.
- Seven dark themes: Blue Hour (new default), Midnight Sketchbook, Night Lavender, Moonlit Ink, Forest Afterhours, Rosewood, Graphite & Amber.
- Reload-inspired oceanic interface: curved department rail, high-contrast selection bands, condensed typography, distinct settings/notes/library compositions, and a full-screen arrow that starts at the clicked tab. Reduced motion and focus mode suppress the wipe. [Reference review and coverage](docs/RELOAD-DIRECTION.md).
- Historical 0.11 Gesture Notes interface: four studio chapters, agent bookmarks, quieter message layout, inline Hana notebook confirmation, distinct unfilled portraits, brief ink sticker reactions, directional page turns and scroll reveals. See [0.11 UI results](docs/UI-0.11-RESULTS.md). This visual release does not advance the main development phases.
- Historical cut-paper Field Notes in 0.12 strengthens the persistent agent masthead, paper-band composition, portrait margin and interruptible motion. [Reina's reference-led direction](docs/REINA-UI-0.12-DIRECTION.md) records the rationale and visual critique.
- Feature Atlas and Hana sandbox foundations: private/versioned feature notes, flow/walkthrough, bounded source observations with revalidation, and an explicitly simulated parameter bench. The recorded Codex runtime-discovery failure is fixed in 0.12.1; packaged live Hana and Aki checks pass with stale desktop PATH. See [backend validation and scope](docs/BACKEND-0.12.1-RESULTS.md).
- Rounded, fluid surfaces; unfilled theme-tinted line portraits; draggable/keyboard-movable context inspector with docking, saved position and reduced motion.
- Live text conversations for Aki, Hana, Nagi, Rika, Hotaru, Mio, Sora, Rin, Mei and Koharu, with distinct roles and voices.
- Aki's Codex runtime: streaming, activity, stop, project inspection/implementation and supported native approvals.
- Hana's live note reviews: source version, interpretation, conflicts and next steps. Edits visibly make earlier reviews stale. Creative approval remains deliberate.
- Actual team handoffs: Aki plans, assigns one or two specialists, passes earlier replies to the next specialist, then summarizes. Separate history saves names, recipients, models and visible messages.
- Team discussions are capped at four inference turns and six minutes, one task at a time. No recursive spawning. They discuss/review; file implementation starts separately with Aki.
- Routing records actual discovered identifiers, timings and inference outcomes. Main model handles substantive work; optional light routing uses the selected fast model or a discovered light candidate with explicitly heuristic tier information. Studio tasks share a five-attempt cap, including any text-schema validation escalation. Tool operations never silently repeat. Unknown capabilities/context/prices stay unknown.
- The Project library holds selected-project files and HTTPS references, including Blender outputs. App artwork belongs to Settings → Appearance → Studio assets.
- Bounded project research: at most two model turns and four readable public pages, actual retrieval metadata, source-linked interpretations, protected source records, editable notebook results, simple relevance ranking and 30-day recheck warnings. See [Phase 6 results](docs/PHASE-6-RESULTS.md) for evidence and limits.

## Connections

Codex uses the installed local app-server and its existing supported sign-in. Runtime discovery checks native PATH, known desktop installation directories and native npm packages on each fresh worker startup, so an old desktop PATH no longer requires restarting Nightshift. Models come from its catalog; a completed turn verifies access for that request. Plan limits apply. Native coding tools currently use this adapter.

OpenAI and Anthropic API adapters accept keys in Settings → Models. Test the connection and choose a listed model. They support text conversations, Hana reviews and team discussions; they are not yet local coding harnesses. API billing/access is separate. No silent cross-provider fallback occurs.

Keys use Electron safeStorage (Windows encryption) in a separate `credentials.vault`, outside records, ordinary memory and backups. The renderer cannot retrieve saved keys. Saving is refused when protected encryption is unavailable.

## Blender and engines

Tools detects Unity, Unreal and Godot descriptors, versions and asset directories. Connected folders enable file access. **Live editor bridges are not implemented.**

The Blender adapter inspects a project-local `.blend` or creates a versioned low-poly supply crate with `.blend`, `.glb` and preview image. With Mei or Koharu selected, say **Create a starter scene** or **Inspect path/to/scene.blend**. `/blender starter` and `/blender inspect path/to/scene.blend` also work. These invoke fixed tools, not arbitrary chat-supplied Python.

Outputs stay in new `Nightshift/exports/<run>` folders under the authorized project. Traversal/junction checks preserve existing files. Blender runs with automatic scripts disabled, isolated settings and bounded time/output. Set `NIGHTSHIFT_BLENDER_PATH` before launching for a nonstandard installation.

**No Blender installation was detected on this PC.** Detection, containment and worker limits are tested. Actual generation, GLB export and rendering remain unverified here. Blender was not installed during this work.

## Memory and backups

Default location: `%APPDATA%\Nightshift Studio`.

- `studio.sqlite`: visible conversations, team rooms, notes/versions, reviews, tasks, proposals, decisions, asset references and settings.
- `memory/`: regenerated readable shared suggestions, approved direction and curated context. Private notes excluded.
- `activity.jsonl`: user-visible events.
- `backups/`: owner backups at launch, normal close, before restore and on demand. Includes private records, excludes credentials.

Settings → Storage opens the folder and offers backup/export/restore. Merge preserves existing records; explicit replace makes a safety backup. Version 1 backups remain readable. Normal close flushes note edits. Interrupted rooms recover as Stopped. JSON record backups do not include artifact bytes; restoring strips cached artifact/host-verification claims and imported execution approvals are superseded. Backups are not pruned automatically; there is no cloud sync.

Notes remain suggestions until approved in the Project bible. Private, archived and unrelated-project notes are filtered before context is sent. Retrieval is bounded, not all history in every prompt. Making a note private cannot erase past disclosures in conversations/reviews. Hidden reasoning is not stored as memory.

Text workers use separate threads with local execution, apps and configured MCP servers disabled. Codex file work uses read-only/workspace-write sandboxes. These constrain writes, not all readable OS files. Keep project version control. Engine binaries require appropriate tools, not text edits.

## Development and validation

Use recent Node with built-in SQLite (Node 24 works), then `npm ci`.

```text
npm test
npx tsc --noEmit
npm run build
npm start
npm run smoke
npm run package
```

Smoke tests use isolated ignored `.test-data/`. Ordinary smoke skips inference. PowerShell `$env:NIGHTSHIFT_LIVE='1'` opts into real Codex read/write checks. `node test/live-team-smoke.cjs` explicitly runs a bounded team plus Hana review and consumes plan allowance.

Tests cover persistence/privacy, stale/cancelled reviews, duplicate proposals, credential separation, provider requests, bounded handoffs, stop/recovery, engine detection, containment and worker limits. Desktop checks cover navigation, native folder selection, themes, inspector controls, notes/briefs, library import, provider selection and restart. GitHub Actions runs source tests, type checking and build without model sign-in or spending.

Original interface: [Lovable](https://lovable.dev/projects/657875a6-9c8f-4007-924d-32f1b84b39bc), [Figma](https://www.figma.com/design/1dgzRH0EuUrPhTAVTVJ9Al). This private repository is adapted Electron source; no public deployment is required.

References: [Codex protocol](https://learn.chatgpt.com/docs/app-server), [Codex catalog/access](https://developers.openai.com/siwc/token-sharing-open-source/codex-app-server), [Claude API](https://platform.claude.com/docs/en/api/overview), [Blender command line](https://docs.blender.org/manual/en/latest/advanced/command_line/arguments.html).

## Current implementation run

See [progress](NIGHTSHIFT_PROGRESS.md), [identity contracts](docs/IDENTITY-CONTRACTS.md), [durable Studio Engine](docs/STUDIO-ENGINE-CONTRACTS.md), [routing](docs/MODEL-ROUTING.md) and [three visual studies/production Creative HQ](docs/REINA-DIRECTIONS-2026-10-24.md). Current approved Gesture Notes art is retained; new character model sheets/companion production, general engine editor control, cloud execution and full experiment isolation remain future work. Ordinary tests run offline; live checks require explicit opt-in.
