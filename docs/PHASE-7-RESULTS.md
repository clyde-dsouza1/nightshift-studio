# Phase 7 — Feature Atlas and Hana sandbox foundations

Version 0.12 follows the phase numbers in MASTER-SPEC-v2. The concurrent visual pass follows [Reina's direction and references](REINA-UI-0.12-DIRECTION.md).

## Working local foundation

Feature records extend existing project notebook notes. Privacy, edit history, project isolation and backups continue through the existing storage system. No separate feature database or new top-level navigation was introduced. Open Notebook → Feature Atlas, or Explain visually beside a kept Hana note. Converting a note is idempotent and preserves its existing audience.

Each feature supports intent, purpose, steps, milestones, related task IDs, dependencies, source/test/asset paths, research-note links, known bugs and limits. A strict versioned schema permits only built-in flow, walkthrough and parameter components. Unknown executable/code fields, invalid graphs, unsafe paths, duplicate milestones, cyclic/cross-project dependencies and out-of-range simulation values are rejected.

- **Concept Lab:** flow nodes and outgoing connections, selected-node inspection and a previous/next walkthrough. These explain owner-described intent, not verified implementation.
- **Implementation Explorer:** explicit read-only inspection of linked project files. Project-root authorization, canonical path containment, secret-path exclusions, regular-file checks, a 1 MB/file cap and bounded reads apply. Up to twelve references; text excerpts cap at 4,000 characters. Assets receive fingerprints without binary interpretation. Test files are read, never executed.
- **Experiment Bench:** an interactive distance/speed/time template with numeric comparison to its saved baseline. It is prominently labelled simulated and illustrative, with the formula and omitted dynamics stated. It does not claim to model an arbitrary selected game feature or read engine performance.

Inspection records contain actual host-generated SHA-256 hashes, timestamps and observed excerpts. Opening an inspected feature rechecks linked hashes; changed/missing/unavailable files and a different authorized root require revalidation. A matching hash establishes a source observation, not behavior verification. Milestone completion is owner-described. Generic renderer writes cannot replace feature schemas or inspection evidence; backup imports discard inspection claims. Public exports omit private dependencies and cached source excerpts.

Feature saves are atomic with their version snapshots and require the expected note version. A stale save is rejected, and the editor retains unsaved wording. Navigation invalidates old async responses. References that are missing, too large, binary source or outside the authorized root remain visibly unavailable.

Discuss with Hana prepares a message only. Private entries must first be shared in the notebook. The sandbox itself makes no inference calls, executes no generated UI code, runs no builds/tests and changes no game files. Hana's existing structured notebook steps can populate the renderer via Explain visually once a real conversation is available.

## Backend reliability refinement

Startup and backup-import recovery now preserve interrupted research-note body text while marking the research status interrupted. Existing stored prose is no longer replaced with a generic recovery sentence. Tests cover preservation, transaction rollback, stale saves, duplicate conversion, invalid schemas, graph/path boundaries, symlink escape, source changes/missing files, file limits, import evidence and public-export privacy.

## Validation and limits

53 automated checks pass, plus TypeScript and the production build. Native desktop checks pass for general project/storage/theme/inspector flows, conversations/Hana, Reina's Artbook, research, Gesture UI and the new Atlas workflow. The Atlas check covers private-note conversion, walkthrough interaction, actual linked-file excerpts, stale hashes, simulation arithmetic, stale-save conflict retaining unsaved text and reload. Tests use synthetic fixtures, not live model inference.

The local Phase 7 foundation is implemented. Live Hana explanation quality and the owner's reported Codex integration failure remain unresolved acceptance work; these checks do not claim that connection is fixed. This release does not advance Phase 8 project indexing, create a general visualization-code executor, measure gameplay performance or prove the backend has no bugs. Additional simulator types and richer graph authoring remain expansion work.

The packaged Windows build also passes the Atlas workflow with isolated fixture data. Its Feature Atlas host module matches the tested source byte for byte, including dependency-cycle validation.

## Deployment

Published private GitHub release v0.12.0 with installer, block map and checksum-validated update metadata. Applied the tested local package silently to the installed desktop app; this was not a validation of a network auto-update download. Installed version is 0.12.0. All eight character portrait/sticker files and the Feature Atlas host match the tested source. A read-only pre-upgrade checkpoint captured 46 studio records with no active tasks, team jobs or research. The installed-app check compared all 18 pre-existing project, note, note-version, message, decision, proposal and task records unchanged, with zero renderer errors and no live inference. The Atlas workflow also passes using the installed executable and isolated fixture data.
