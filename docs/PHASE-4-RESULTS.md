# Phase 4 — Nagi workflow and startup animation

Aki, Hana and Nagi now have a permanent one-click conversation strip. Nagi is visible without opening the full agent menu; existing specialist chats remain accessible. Her portrait is bundled theme-tinted line art.

Chill Chat and Deep Dive are persistent Nagi modes with separate prompt behavior. Chill is conversational and avoids mandatory structure; Deep Dive examines mechanics, references, tradeoffs and prototype experiments. Codex Deep Dive enables native web search in an otherwise restricted read-only worker, with shell/file/code/MCP/browser tools disabled. API connections remain analysis-only and explicitly disclose unavailable browsing. Live model research has not been validated in this phase; the UI and data workflow were tested without consuming AI allowance.

Save idea creates one private editable notebook record per source reply. Plan with Hana explicitly shares it and passes the original owner conversation plus the current edited idea into Hana's chat for planning. Existing owner edits survive sharing; source conversation and mode are retained. Inspiration trails are visible in the notebook; extracted HTTPS references are labelled unverified rather than presented as checked research. Ideas do not authorize implementation.

Startup adds a brief moon/orbit stroke reveal, rounded Nightshift wordmark and soft fade. It lasts roughly 1.15 seconds, does not intercept pointer input, supports Escape, and is skipped for reduced motion or Focus Mode. It does not fake loading progress or add model calls.

Validation: 29 automated tests passed; TypeScript and production build passed; existing desktop smoke passed. Nagi UI smoke verifies visible access, mode persistence, private saves, source trail and Hana handoff using a clearly labelled synthetic provider fixture. Startup smoke verifies presence, automatic dismissal, nonblocking input and reduced-motion skipping. No paid model calls were used. Packaging, publication and installed validation are recorded below when complete.
