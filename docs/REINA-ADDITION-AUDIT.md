# Reina addition — verified baseline and dependencies

Owner instructions take precedence over the imported v3 document: preserve working features, retain Nagi's name and identity, and keep phase numbers tied to the previous MASTER-SPEC-v2 instruction set. The v3 document is an additive product reference, not a renumbering or rewrite. Reina is the immediate priority before continuing the prior roadmap.

## Baseline inspected before implementation

| Area | State | Evidence / implication |
| --- | --- | --- |
| Windows desktop shell | Implemented | Electron main/preload, isolated renderer, React/TypeScript; not a hosted web product |
| Aki orchestration | Implemented foundation | Native Codex adapter, bounded TeamCoordinator, task/event snapshots, owner review, explicit implementation authorization |
| Separate Aki/Hana/Nagi conversations | Implemented | Sidebar destinations, independent histories/drafts, same-project read-only consultation |
| Hana notebook | Implemented foundation | Structured offers, host-enforced write consent, editable private drafts, versioned proposals and Aki handoffs |
| Research | Implemented foundation | Public HTTPS host retrieval, bounded discovery/synthesis, protected metadata, ranked shared research, source dates and stale warnings |
| Storage | Implemented | SQLite/WAL, readable shared Markdown mirror, JSON backups, encrypted credentials separate from exports |
| Providers | Implemented / partial | Codex local implementation; OpenAI/Anthropic text adapters; selected lighter-model routing exists, evaluated adaptive escalation does not |
| Art and audio tools | Partial | Blender fixed inspect/starter tools and engine descriptor detection; no general image/music generator or live engine bridge |
| Existing visual language | Implemented | Dark themes, rounded fonts/surfaces, reduced motion, floating inspector, approved raster line portraits |
| Reina | Missing | No role, conversation, language mode, portrait or art-direction workflow before this addition |
| Existing art specialist | Implemented | Sora remains a specialist; adding Reina must not erase Sora or existing conversations |
| Automatic updates | Implemented / verified baseline | v0.9.0 installed through private GitHub feed; 16 records preserved in the prior installed check |

## Minimal implementation milestone

1. Add Reina as the fourth primary collaborator using existing conversation/provider/context/research infrastructure. Accept when her history stays separate and all four can consult same-project context.
2. Add stable creative-director rules, anti-generic-art critique, Professional/Confident/Playful Authority modes and language intensity. Default Confident; modes never grant tools or authority.
3. Generate a distinct original portrait matching the approved line-art cast; render it as unfilled, theme-tinted app artwork. Preserve Nagi and all existing portraits.
4. Add structured, previewable art-direction drafts: intent, justified palette, principles, references by purpose, avoid list, acceptance checks and production prompt. Source dates come only from actual saved retrievals.
5. Reuse notebook persistence for a compact Artbook, with explicit owner save, editable/private drafts and owner-requested shared handoffs to Aki. No automatic implementation.
6. Reuse the existing fixed Blender tools and bounded team routing. Document unsupported generation/live-editor capabilities rather than claiming them through a persona prompt.
7. Validate baseline tests, new host contracts and desktop interactions; package/publish/update through the existing updater only after checks pass.

## Remaining dependencies from the additive document

Image-search galleries and attributed downloaded reference imagery require a dedicated retrieval/import adapter. Actual concept/image/music generation needs an installed, explicitly configured execution adapter. General Blender modeling/rigging, multimodal project inspection, specialist proxy departments, evaluated adaptive routing, visual collaboration surfaces and mobile access remain follow-on infrastructure. Their text descriptions do not make them implemented.

The next numbered phase remains **Phase 7 — Feature Atlas and Hana's sandbox** in the previous roadmap. This Reina milestone is an additive priority, not a replacement phase numbering scheme.
