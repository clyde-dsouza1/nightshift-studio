# Phase 3 — shared execution and handoff foundation

The shared StudioEngine now wraps implementation tasks, bounded team reviews and Hana model reviews. Each execution has a stable ID, versioned contract, project/owner/kind, original request, permitted context snapshot, dependency field, timestamps, result, verification state and evidence. Legacy planning tasks remain compatible. Schema checks also apply to imported records.

Task and audit event updates commit in one SQLite transaction. Runtime records actual command/file-change event metadata (type, state, item ID, available exit code and timestamp), excluding command text and file contents. This is activity evidence, not automatic proof of correctness. Completed model turns remain unverified. Owners can attach review evidence through task details; owner review is labelled separately from automated testing.

States: running, completed, failed, stopped and needs-review. On restart, interrupted executions become needs-review with a warning that changes may already exist. Work is not silently retried or claimed to run while the app is closed. Invalid requests and declined implementation never trigger unapproved model work.

Hana-to-Aki planning tasks now retain the full original shared note, source version, complete proposal, approved decision IDs and explicit proposal-only authority. Future agent context includes bounded task summaries and relevant handoffs, excluding handoffs whose source note is now private or archived. Existing raw history remains intact. Private drafts are excluded from execution snapshots.

UI additions stay inside the existing context panel/task details. Engine-owned records cannot be edited through generic renderer writes. Existing manually queued planning records retain their controls and are explicitly described as planning records.

Validation: automated tests cover outcome/evidence separation, failures, cancellation, restart recovery, context snapshot stability, private-note exclusion, handoff validation and import rejection. Desktop tests cover owner evidence submission and protected execution records with clearly labelled synthetic fixtures. No paid/live model calls made for this phase. Actual game correctness and real provider behavior remain separate acceptance checks.

This provides the Phase 3 shared foundation. It does not implement a dependency scheduler, persistent background worker service, research retrieval, Feature Atlas, or automatic test runner. Those capabilities remain in the roadmap. Phase 4 is Nagi's full creative workflow: conversation modes, saved ideas and structured transfer to Hana, using these records.

Final validation: 24 automated tests, TypeScript, production build, engine UI smoke and packaged desktop smoke passed. Windows v0.5.0 installed successfully (exit 0); installed-copy validation confirmed version/data directory, zero renderer errors and 14 records identical to the pre-upgrade backup (2026-10-22T18:02:39.920Z). The original installed-check test incorrectly compared against a much older schema-1 backup, rejecting a legitimate version-5 note; it now accepts an explicit recent pre-upgrade baseline. No user data was rolled back. Source pushed to the existing private repository.
