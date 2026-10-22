# Phase 1 — language and personality foundation

Added Clean/Casual/Unfiltered preferences under Appearance, one expandable section for per-agent intensity and illustrative samples, reset defaults, persistent settings, and a shared language policy applied inside Runtime.infer for Codex and API conversations, Hana review and team workers. No post-generation censorship or user-text rewriting.

Nagi is the renamed Pixel concept, now available for regular conversation with her own voice and transparent line portrait. Aki and Hana also use the approved detailed raster line art. Existing specialist chats and user data remain available. Full Nagi research/idea handoff and the three-primary-agent navigation belong to later phases.

Validation: 19 automated tests passed; TypeScript check passed; production build passed. Desktop smoke passed with isolated SQLite data: language controls, Clean override, settings restart persistence, Nagi selection, existing note/proposal flow, themes, asset library and zero renderer errors. No paid live inference was invoked. Tone consistency across repeated live conversations remains a manual acceptance check; policy tests do not prove model adherence. Provider billing and content restrictions remain provider-controlled.

Minor existing bundler warnings concern dependency use-client directives and source maps; production compilation succeeds.

Windows v0.3.0 NSIS installer built successfully. The packaged executable also passed the full desktop smoke flow with isolated test data and restart checks. This run did not replace the user's installed application or modify their real studio database.

Next: Phase 2 Midnight Sketchbook foundation, preserving the conversation-first shell. Introduce tokens, drawn selection circles, readable handwritten accents, reduced-motion behavior and Focus Mode incrementally. The full roadmap is retained in MASTER-SPEC-v2.md; the historical Pixel name there now means Nagi.
