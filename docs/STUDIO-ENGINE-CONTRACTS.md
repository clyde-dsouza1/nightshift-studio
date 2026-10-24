# Studio Engine: persistent workflow foundation

This additive foundation reuses the existing SQLite `tasks` and `events` records. It introduces no database, agent framework, dependencies, model calls or background execution. Existing `engine.execute` and owner-review callers remain supported.

## Host integration

`engine.execute(projectId, 'aki', 'studio-work', request, async taskId => { ... })` creates a durable task and acquires the one-task lock. During the callback, call:

- `engine.assign(taskId, {specialistId, headId, question, depth:1})`: at most two unique specialist assignments. Contracts describe tools and deliverables; they do not grant a tool or start inference.
- `engine.recordEvent(taskId, type, detail)`: task-linked, host-produced lifecycle activity, with bounded details. Do not pass arbitrary model status claims as verified activity.
- `engine.recordApproval(taskId, {stage, status, by:'owner', reason})`: an explicit host-mediated approval boundary. Model discussion never calls this API as an approval. Requested and approved are separate statuses. `verified-result` cannot be set as an approval.
- `engine.recordHandoff(taskId, {from, to, summary, artifactIds:[]})`: department-to-department finding, linked only to artifacts in the same task.
- `engine.recordArtifact(taskId, {name:'findings.md', text, sourceIds:[]})`: actually writes a new bounded text file and records its host-observed hash in the same durable task.
- `engine.inspectArtifact(taskId, artifactId)`: rechecks the real file and persists a content-only observation. A changed file returns `changed`.
- `engine.readArtifact(taskId, artifactId)`: returns `{artifact, text, observation}` from one bounded read. The current project must be active and every linked note source still shared and available. This API performs no inference or execution.

`execute` refreshes the stored task before completing so specialist assignments, approvals, handoffs and artifacts are not lost. Its worker must return an explicit existing terminal result status. `begin` and `finish` are also available for host-managed workflows; callers using them directly must guarantee a terminal result or recovery.

The specialist registry is separate from the characters' identities. Seventeen focused contracts span engineering, design/documentation, visual/audio production and experience critique. They are immutable, own a department and disallow recursive helpers. A specialist contract does not imply Unity, Blender, rendering, browsing or test execution is installed or available.

## Artifact permissions and provenance

Files are written only below the app's studio data folder, in `artifacts/<project-id-hash>/<task-id>/<artifact-id>.txt`. Display filenames never select paths. Only new UTF-8 text of at most 128 KB is accepted; existing files are never overwritten, arbitrary code is never executed, and this API does not write into a project folder. Project writes require a separate explicit implementation scope and tool path.

Directories cannot be redirected outside studio data through junctions. Bounded regular-file reads hash actual bytes using SHA-256. Source note IDs must be shared, current and within the same project or studio scope. Current source privacy is checked again on read. Imported absolute paths are never trusted or used.

`provenance:host-written` proves the host wrote file bytes. `contentVerification:unverified` distinguishes that fact from the truth of the prose. `source:host, claim:artifact-content, status:hash-matched` proves a bounded file matches the originally recorded bytes. It does **not** prove research is credible, implementation exists, a test ran, or the result is correct. Task verification remains `unverified` until an explicit owner review. Model-authored findings remain proposals.

Record mutation and its event use one SQLite transaction. If database persistence fails after creating an artifact, its new file is removed and metadata rolls back. Renderer notification failures do not turn a committed task into a reported failed write. Ordinary tests run without inference.

## Installation and recovery

The package already includes `desktop/**`; the new modules require no extra install hook or migration. New arrays are additive on existing schema-version-one tasks, and legacy planning records remain valid. On startup, existing engine recovery marks running execution records `needs-review` and emits an interruption event. It does not retry model calls, execute pending actions or claim partially written work completed. Referenced artifact files remain inspectable for review; a crash between file creation and database commit can leave an unreferenced file within studio data, which is not treated as an artifact or executed.

Record-only JSON backups do not carry file bytes. Imports must strip cached host evidence and artifact references rather than treating imported hashes as fresh verification. The host integration owns that sanitization. Missing files are reported as unavailable; no system searches outside the studio artifact namespace to reconstruct them.

## Automated evidence

`node --test test/engine.test.cjs test/studio-contracts.test.cjs` checks legacy execute compatibility, one-task locks, durable completion/restart, bounded specialist assignment, owner approval states, same-task handoffs, shared-note source scope, current privacy revocation, real file modification detection, transaction rollback and file cleanup, directory junction escape rejection, model-claimed verification rejection and disconnected-renderer notifications. These checks are host fixtures, not live-agent acceptance.
