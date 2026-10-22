# Nightshift Studio 0.2.0 — validation

Checked on this Windows PC on 22 October 2026.

| Check | Result |
| --- | --- |
| Domain, storage, providers, coordinator and integration tests | 17 passed |
| TypeScript | Passed |
| Vite production build and Windows installer | Passed |
| Desktop UI and persistence | Passed in source and installed copies; zero renderer errors |
| Existing data through upgrade | Eight previous project/note/decision records compared and preserved |
| Windows credential encryption | Saved a dummy key, verified exclusion from records/backups, removed it; no provider request sent |
| Live Codex read | Read the expected marker from a disposable authorized project |
| Live Codex implementation | Created the exact requested test file in that project |
| Live team conversation | Aki → Rika → Aki completed, with persisted handoff and summary |
| Model routing | Aki used gpt-6.1-sol; Rika used selected lighter gpt-6-luna |
| Live Hana review | Completed through gpt-6-luna with structured interpretation and next steps |
| Team/review restart recovery | Real saved records reopened and displayed correctly |
| GitHub source validation | Initial pushed source passed Windows GitHub Actions |

The desktop smoke exercises project creation and native folder selection, immediate theme switching, keyboard panel movement and docking, note sharing, offline review, brief handoff, stale review detection, game-asset import, provider selection, backup and restart recovery. Tests use isolated data; the installed-data check compares existing records without modifying their contents.

The team room is a bounded discussion/review workflow, capped at four inference calls. Project file edits remain an explicit task with Aki. No infinite agent conversation or silent paid-provider fallback is enabled.

Blender was not detected on this PC. Its fixed-script adapter, engine descriptors, path containment and worker limits are tested; actual Blender scene generation, GLB export and preview rendering remain unverified. Unity, Unreal and Godot detection uses representative project fixtures. Live editor bridges are pending.

OpenAI and Anthropic API adapters passed request/credential tests. No real provider API key was supplied, so their remote inference is not reported as tested. The real inference checks used the signed-in local Codex connection.

Installer: `Nightshift Studio Setup 0.2.0.exe` (125,493,824 bytes).

SHA-256: `D4475EF8CDE1E67DA9FCEE5793E7E773F9F15413D8D1D63E82939C1F9B41DC82`.

Private source repository: [clyde-dsouza1/nightshift-studio](https://github.com/clyde-dsouza1/nightshift-studio). Local data, encrypted credentials, test state, dependencies and packaged builds are excluded from Git.
