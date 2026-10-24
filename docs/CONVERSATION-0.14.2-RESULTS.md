# Conversation reading increment — 2026-10-25

The owner selected Undertow and refined the brief to remove the permanent left column. All main navigation should unfold from a top-left radial menu, leaving the conversation to fill the recovered space. Reina implemented and visually reviewed that direction in `designs/reina-menu-studies`; it remains a separate review artifact. The canonical feature phase numbering is unchanged.

## Production increment

- `ChatText` uses [react-markdown](https://github.com/remarkjs/react-markdown/blob/main/readme.md) and remark-gfm for completed and streaming personal/group replies and peer-chat previews. React memoization avoids reparsing unchanged historical replies on every stream update. No raw HTML is enabled; HTTPS references open only on user activation; image references render as links rather than automatic network loads. Single asterisks denote emphasis, paired double asterisks denote bold, and fenced code preserves literal markers.
- `useChatScroll` follows the transcript only while its reader is near the bottom. Scrolling up preserves position during output/completion and agent changes. An unread indicator survives channel switches and provides a Jump to latest action. A deliberate owner send returns to the current conversation's latest output. Scrolling changes only the transcript element, never the outer window.
- Reina approved the conversation proportions and reviewed a captured desktop fixture. Her requested corrections were applied: 80% maximum owner bubble on wide windows; the Jump control participates in layout rather than overlapping an expanding composer; the inner textarea outline is removed while the outer focus indication remains. The conversation lane is at most 840px; body text is 16px/1.7; the composer starts at three lines and expands to 180px; drawings occupy a quiet background layer.
- Existing brief expression stickers remain functional. A regression check caught an overaggressive hide rule; Reina specified a reserved heading-side slot when space is tight and a small outer-margin placement on wide windows. Their 3.2-second lifetime and artwork/focus preferences remain intact, with no overlay over the reading lane.
- Page sweeps capture actual pointer coordinates or a keyboard-activated control's center. Pure geometry chooses the nearest workspace edge and travel toward the opposite edge. The arrow is clipped inside `.studio-content`, with cancellation on rapid navigation, resize, focus mode or reduced motion. Header/sidebar remain outside that curtain. The full no-sidebar fan is still the design study, not production Shell navigation.

## Evidence

- 139/139 unit tests, including four-direction/clamping geometry.
- TypeScript and production build pass; existing third-party directive/sourcemap and bundle-size warnings remain. The Markdown dependency increases the built renderer bundle; no syntax-highlighting or remote rendering service is added.
- `conversation-reading-smoke.cjs`: actual isolated Electron fixture verifies bold/emphasis/lists/table/fenced literal code, safe links/raw HTML/no automatic image request, personal and group output while scrolled up, final completion, per-agent position/unread state, explicit Jump, growing composer and 1480/1040/760 layouts. Inference is an offline fixture.
- `interaction-motion-smoke.cjs`: Enter/Shift+Enter/IME, actual arrow-tip origin, workspace coverage/clipping, rapid interruption, focus mode and reduced motion.
- Ordinary desktop, group-chat and late-interruption/restart smoke checks pass. No live model calls or real AppData used in these fixtures.
- Reina's separate prototype smoke verifies the top-left fan/no sidebar, all four pointer/keyboard origins, reversible note consent, saved drafts, deferred offers, theme reset, scroll preservation and 1480/1040/760/430/320 layouts. See `docs/REINA-THREE-MENU-STUDIES.md`.
- Final local 0.14.2 package matches all 86 desktop/built files; installer size/SHA-512 match its update feed. Packaged reading, motion and ordinary desktop checks pass after the reaction-sticker correction. Real installed app and AppData have not been changed by these fixtures. Source/design checkpoint: `6446685`.
- Both GitHub Actions jobs succeeded. Private v0.14.2 is published; streaming verification of all three published assets matches their byte counts/SHA-256 digests, and the published installer matches its update-feed SHA-512/size. This does not verify a network auto-update round trip or replace the currently installed app. See `docs/RELEASE-0.14.2-VERIFICATION.json`.

## Next concrete action

Port the reviewed Undertow no-sidebar navigation to the production Shell as its own increment, preserving access to every existing destination/tool and extending navigation, accessibility and populated-layout regression checks. Keep provider/data/engine behavior intact. No additional live inference is authorized by this increment.
