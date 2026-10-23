# Nightshift 0.11 — Gesture Notes UI

This release implements the reviewed C / Gesture Notes direction in the existing Electron app. It changes presentation and note confirmation, preserving the provider, storage, model, research, engine and authorization behavior. The main roadmap still uses the previous master instruction set; Phase 7 remains Feature Atlas + Hana sandbox.

## Implemented

- Four studio destinations, project switcher in the header and four direct agent bookmarks. Specialists remain available from the conversation selector. Consultation, research and Reina's Artbook are under Tools.
- Bricolage Grotesque headings and DM Sans body, bundled locally with SIL Open Font License texts. Six existing dark themes remain selectable. Midnight Sketchbook uses charcoal, ivory and muted clay.
- Rounded notebook cover, binding, open conversation text, restrained ink underlines and a quieter composer. No repeated agent message cards.
- Aki leans into work; Hana reads nearly front-on; Nagi looks over her shoulder; Reina holds her pencil low. Native SVG masks remove source paper and tint the line art with the active theme. Portrait opacity is .62 on the main desktop layout, raised from the .24 design preview; chat reserves a separate margin. Nagi's solid hair fills were removed with a targeted image edit before integration.
- Four acting sheets are bundled. Brief, nonblocking reactions accompany new replies/drafts and confirmed Hana saves; historical replies do not replay reactions on navigation. The color studies use a small paper sticker treatment; they are not claimed as grid-perfect pixel sprites.
- Directional agent page turns, portrait entrance, menu drops, scroll reveals for settings sections and tactile hover/press states. No artificial scrolling, perpetual character bobbing or continuous pointer tracking. OS reduced motion, the existing app setting and focus mode are respected. Motion animates opacity/transform, and observers/animations clean up when the view closes.
- Hana's structured plan stays behind her conversational reply. Inline Write to notebook / Not now replaces the separate title/checklist proposal panel. Accepting uses the existing idempotent SQLite write, stays private, and opens the existing editable notebook. It does not write a game-project file or start development.

## Reina review

Workflow: inspected actual components and approved artwork; used the selected C drawing language; compared the existing preview and native window; integrated and critiqued the screenshots; refined the sidebar type and menu placement.

Reference: [Apple's MacBook Pro page](https://www.apple.com/macbook-pro/) for the requested product-presentation direction; motion adaptation is our design judgment. [Apple motion guidance](https://developer.apple.com/design/human-interface-guidelines/motion) is the related source. Notebook structure and original characters remain Nightshift's own design.

The artwork has a clear role: quiet presence in the margin, brief stronger reaction on a real event. Large acting comes from brow/mouth/gesture changes; it does not require a permanent animated mascot. Existing art overrides in Settings still take precedence; reset an override to see the bundled drawing.

Residual limitations: small-size sticker pixel cleanup and finer line simplification are still possible improvements. Additional specialists retain their text/initial identity until they have approved artwork; the old generic shared-pose fallback was removed. This release does not create new engine bridges or alter the live agents' capabilities. Long sessions and subjective animation comfort still benefit from owner feedback.

## Validation

- 46 domain, storage, provider, engine, runtime, research and updater tests pass with no live inference.
- TypeScript and the production build pass.
- Desktop smoke passes: real SQLite/restart, projects, themes, inspector dragging/docking, notebook review/handoff, game library, connection settings.
- Conversation smoke passes: separate chat histories/drafts, consultation, explicit Hana acceptance and editable saved note.
- Reina smoke passes: fourth chat, new artwork asset, Artbook, owner edits, Aki draft handoff and persisted personality selection.
- Startup smoke passes: nonblocking intro and reduced-motion behavior.
- New Gesture UI smoke passes: no proposal card or premature write; inline acceptance; private note saved and editable across reload; all four portrait sources decode; menu opens downward; agent change animates; OS reduced motion suppresses the page animation; focus hides artwork; 1040px layout has no horizontal overflow. No model calls.

Screenshots are development evidence rather than additional controls or app content.

## Package and installation verification

The packaged Windows executable passes Gesture UI smoke. Commit 7dcc568 was pushed to the private repository and release v0.11.0 was published with installer, blockmap and checksum metadata. Repository privacy was checked through GitHub's API.

The installed 0.9.0 updater discovered the release and started downloading, but only about 24 MB of 143 MB arrived before the four-minute verification timeout. This attempt did not complete installation. The tested local installer was then run silently and exited with code 0; the user did not need to click through another installer. No claim is made that the end-to-end network updater passed this run.

Installed verification confirms 0.11.0, all eight portrait/sticker assets byte-match the tested source, four agent bookmarks exist, zero renderer errors, and all 16 records in the checkpoint's project/note/version/message/decision/proposal/task tables remain identical. The installed check made no inference calls. The updater remains configured for the private GitHub feed.
