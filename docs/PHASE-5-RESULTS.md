# Phase 5 — separate chats, consultation and notebook handoffs

Aki, Nagi and Hana are separate named chat destinations in the sidebar, with independent project histories and unsent drafts. The header identifies the active conversation. Existing chat records are retained, not migrated into a combined transcript. Specialists remain accessible through the agent selector.

Check another chat opens recent same-project messages read-only and can put a discussion request into the current composer. Agent context includes bounded labelled excerpts from the other primary chats. Private notebook drafts and other-project conversations are excluded. Conversation text is context, not authority to implement.

Hana now returns a natural reply with an optional structured notebook suggestion. As a substantive idea forms, her prompt directs her to ask whether the owner wants it written. The card previews steps and offers Write to notebook or Not now. Notebook writing is enforced by host code: a direct owner request, an affirmative reply to an outstanding offer, or the explicit card action. A model-created suggestion alone cannot write. Saying yes saves the exact offered plan without another inference. Declined/saved offers do not make an unrelated yes into consent.

Saved notes are private, editable drafts with steps as checkboxes, acceptance checks, a version snapshot and an actual notebook.written event. Reaccepting a saved offer preserves owner edits and does not create duplicates. The owner can explicitly share/approve direction through the existing notebook workflow; notebook creation never starts development.

The Team room adds a collapsed How this task moved view built from actual recorded handoffs and summaries, including current room state. It does not fabricate agent activity. Existing task evidence and review controls remain intact.

Validation: 34 automated tests pass, plus TypeScript and production compilation. Desktop checks cover separate history/draft switching, chat consultation, accepted Hana offer → editable notebook/checklist, project/privacy boundaries, ordinary note/proposal flow, Nagi handoff, task review and startup/reduced motion. Model output is simulated in runtime tests; no paid inference is used. Real model quality and whether it offers at the right conversational moment remain live acceptance checks. Notebook consent and writes are enforced independently of that model behavior.

This delivers the Phase 5 collaboration foundation and owner-requested notebook behavior. Full milestone dependency graphs and automatic implementation scheduling remain future work. Phase 6 is the shared research engine and source records.

Deployment: v0.8.0 was published to the private GitHub release feed and installed through the existing app's automatic startup-check/download/quit-install path. No manual installer invocation was used. Installed-copy checks confirm version 0.8.0, all 16 pre-upgrade records preserved, zero renderer errors, three named chat destinations, Nagi's working composer/artwork and Hana's distinct conversation. The live feed reports current with automatic updates enabled. The app is reopened on Hana's chat.
