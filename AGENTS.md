# Nightshift Studio

This is the local Electron desktop source. The original interface was imported from Lovable; this new private repository is standalone unless explicitly connected later.

- Keep the default workspace conversation-first: four main destinations, one agent selector, extra tools revealed only when needed.
- All bundled character portraits use unfilled, theme-tinted line art. Keep application artwork separate from game assets.
- Persist visible conversations and shared project context. Never put provider credentials in records, logs, exports or source.
- Keep team inference bounded. Do not start model calls from ordinary unit tests.
- Be explicit about actual tool capability and validation; file access is not a live engine bridge.
- Run npm test, npx tsc --noEmit, npm run build and the relevant desktop smoke checks. Live tests require an explicit opt-in and use plan allowance.
- Do not rewrite published Git history or force push.
