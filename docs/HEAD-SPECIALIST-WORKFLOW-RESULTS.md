# Department head → specialist → head draft work

The explicit `/task` studio deliverable path now accepts a department owner. Aki, Hana, Nagi and Reina each scope a bounded assignment, select one of their own applicable registry specialists, receive an actual separate worker response, review it and communicate the accepted draft. Ordinary personal conversations remain separate, with no automatic delegation on casual messages.

The worker uses its own specialist system identity and scoped project/shared-note/research/decision context. It does not inherit the head's personality, personal conversation or peer chat history. Codex creates separate ephemeral read-only threads per stage; other providers receive separate requests with the same distinct system identities. No stage gets shell, file changes, media generation, helpers or tool execution. Host retrieval and explicitly authorized `file:` inspection retain the existing boundary.

Normal work uses four actual inference requests: scope, specialist work, head review, head communication. One revision is allowed and must receive a second head review, bringing the limit to six. Malformed review, missing review fields, interruption and persistent blocking issues fail closed. Automatic structured-output escalation is disabled for this path. All stages use the same durable task routing budget.

Task events record stage, request ID, head/specialist identity, request/response hashes and returned model, plus Codex thread/turn IDs when supplied. Events do not contain prompt/response contents or credentials. Team messages contain actual stage outputs. `teamRooms.workflow` records stage/status and pending/changes-requested/accepted/blocked review state. `accepted` means a model accepted a text draft for communication; it never changes task verification from `unverified`.

Sources are checked before and after each call. Shared notes introduced between stages are added to durable task provenance. Artifact references now support the same 256-source cap as task provenance, rather than silently losing references above sixteen. Withdrawing a source prevents later stages, future artifact access and derived public export. Previously recorded owner-only history remains in the local database and full owner backup by design.

## Integration

- `studioWork(projectId, prompt, headId = 'aki')`; the task owner and room head must match.
- `runStudio(projectId, prompt, taskId, engine, headId = 'aki')` uses that owner.
- Worker messages retain the owning head's `agentId` for compatibility and carry `actorKind: 'specialist'`, `specialistId`, `requestId` and `stage`. Head messages carry `actorKind: 'head'` and their stage. UI should label the worker identity using these fields.
- Stages: `scope`, `specialist-work`, `head-review`, optionally `specialist-revision` and `head-re-review`, then `communicate`.
- `room.maxTurns` is six; `room.turnsUsed` counts actual attempted stage calls. Routed counters independently enforce the provider budget.

## Offline evidence

`test/head-specialist.test.cjs` checks all four heads through the real Runtime/provider adapter with mocked responses; dedicated worker identity/context, unchanged personal histories, four-call routing, six-call revision/re-review, malformed/missing/blocking review, cancellation, provider failure and fresh retry, interrupted restart, in-flight source withdrawal, late source tracking, public export privacy and more than sixteen source references. A mocked Codex transport checks four actual distinct thread/start and turn/start requests, text-only config and persisted returned thread/turn IDs. No external provider or model was called.

Existing `test/studio-work.test.cjs` and desktop studio smoke fixtures were updated for the owning-head contract. The focused backend tests passed; the root integration pass owns the final full suite, rendered UI acceptance, package and release checks.

## Deliberate limits

This increment produces source-linked text drafts and review records. Specialists do not yet edit projects, execute tests, generate images/audio/3D, operate engine/editor bridges or deploy. Explicit **Implement** remains Aki's existing approved native tool path; it has not been migrated to specialist execution. Existing team-review and group-chat flows also retain their previous behavior. Interrupted tasks are stopped/need review and require a fresh task, never silently replayed. The head/specialist protocol is tested offline; no new live inference or qualitative personality validation was authorized or performed.
