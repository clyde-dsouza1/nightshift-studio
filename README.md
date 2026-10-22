# Nightshift Studio

A local Windows desktop AI game studio. Talk to Aki, keep suggestions with Hana, and bring specialists into a separate team conversation. The default workspace has four destinations: **Desk, Notebook, Team room, Game library**. Other tools appear when needed.

## Use the app

Install `release/Nightshift Studio Setup 0.2.0.exe`. Installers are local outputs excluded from this repository. This development build is unsigned.

1. Create a project in the project menu. Choose its real folder with Browse or Settings → Tools. Typed/imported paths do not grant access.
2. Talk to Aki. Discuss inspects without project writes; Implement confirms the task and works in the selected folder through Codex.
3. Choose any agent in the conversation header, or start with `@hana`, `@rika`, `@mei`, etc.
4. Keep ideas in the Notebook. Notes start private. Share one, open Hana's review, then Ask Hana. The offline checklist is under Quick offline check.
5. Give the Team room a task, use `/team your brief`, or select Bring this to the team from the composer.
6. Switch dark themes from the header palette. Artwork, motion, models and credentials live in Settings.

## Implemented

- Native Windows app with bundled fonts/assets and persistent local data.
- Multiple projects, conversations, notes/versions, checklists, briefs, tasks and approved decisions.
- Five dark themes: Night Lavender, Moonlit Ink, Forest Afterhours, Rosewood, Graphite & Amber.
- Rounded, fluid surfaces; unfilled theme-tinted line portraits for nine agents; draggable/keyboard-movable context inspector with docking, saved position and reduced motion.
- Live text conversations for Aki, Hana, Rika, Hotaru, Mio, Sora, Rin, Mei and Koharu, with distinct roles and voices.
- Aki's Codex runtime: streaming, activity, stop, project inspection/implementation and supported native approvals.
- Hana's live note reviews: source version, interpretation, conflicts and next steps. Edits visibly make earlier reviews stale. Creative approval remains deliberate.
- Actual team handoffs: Aki plans, assigns one or two specialists, passes earlier replies to the next specialist, then summarizes. Separate history saves names, recipients, models and visible messages.
- Team discussions are capped at four inference turns and six minutes, one task at a time. No recursive spawning. They discuss/review; file implementation starts separately with Aki.
- Optional routing uses the lighter model you select for specialist reviews and short Hana tasks; main model handles planning/synthesis. Disable it to pin work to the main model. Cost depends on provider/model/plan; the app does not invent savings.
- The Game library holds selected-project files and HTTPS references, including Blender outputs. App artwork belongs to Settings → Appearance → Studio assets.

## Connections

Codex uses the installed local app-server and its existing supported sign-in. Models come from its catalog; a completed turn verifies access for that request. Plan limits apply. Native coding tools currently use this adapter.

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

Settings → Storage opens the folder and offers backup/export/restore. Merge preserves existing records; explicit replace makes a safety backup. Version 1 backups remain readable. Normal close flushes note edits. Interrupted rooms recover as Stopped. Backups are not pruned automatically; there is no cloud sync.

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
