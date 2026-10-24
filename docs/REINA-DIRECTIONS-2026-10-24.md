# Reina — three studio compositions, 24 October 2026

## Status and boundaries

Master handoff UI Phase 7 composition studies and Phase 8 local interactive prototype are complete as reviewable design work. This is an offline HTML/CSS/JavaScript study, **not the production interface and not live agent orchestration**. No model calls, external requests, project file writes, provider keys or paid downloads. Sample replies are explicitly marked scripted. Local chat drafts, replies and Hana's inline confirmation live only in the page's memory and reset on reload.

Open [the editable studies](../design/studio-directions-2026-10-24/index.html). The direction buttons switch actual layout structure, not palette variants. Project selection includes a desktop radio, a research archive and a weather application to avoid a gaming-only premise. The four heads use the new roles: Aki / Engineering, Hana / Design, Reina / Creative, Nagi / Critique.

The approved Gesture Notes portraits are reused through an SVG luminance-to-alpha mask. Original source images remain unchanged, with theme-tinted line art and no new character generation. Existing Bricolage and DM Sans font files are reused locally; their license files remain in `public/fonts`. No chibi generation was needed for composition testing. Character redesign remains a separate phase.

## Focused primary references

| Creator reference, checked during this work | Principle taken | Original Nightshift application |
| --- | --- | --- |
| [Persona 5 Royal — ATLUS](https://p5r.jp/) | Large changes in scale, distinctive character placement, text and shape functioning together as identity. The official page is used as a primary visual reference; these are Reina's compositional observations. | A department is a spatial change with a different typographic statement, active accent and character position. No ATLUS artwork, game logo, exact layout or signature color system is imported. |
| [The Public Theater 2014–2015 — Paula Scher / Pentagram, with Kirstin Huber](https://www.pentagram.com/work/the-public-theater-2014-2015-campaign) | Alternating angled typography makes a repeatable rhythm; its creator describes skewed bands interacting with images. | A uses a diagonal action spine and offset active strip. Body copy stays horizontal and readable. The project does not copy Knockout, poster text or the campaign palette. |
| [Meet Liquid Glass — Apple, WWDC25](https://developer.apple.com/videos/play/wwdc2025/219/) | Motion can communicate a change of context and keep content primary. No claim of reproducing Apple's rendering system. | Chapter, type and character travel at different bounded distances, then settle. No looping parallax, glass shader or scroll hijacking is added. |

The Apple HIG Motion page exposed only a JavaScript fallback to the browsing tool; its Markdown endpoint could not be fetched. It is not used as evidence for detailed timing rules. The exact timing below is an original prototype choice, not a quoted Apple standard.

## A — Expressive Creative Headquarters

Actual composition: asymmetric three-zone stage; diagonal department action spine on the left, large three-line statement in the center, cropped portrait opening on the right. Project/context tools stay in a quiet top line. Conversation and work views share one stable reading column. The lower chapter line points to the next view.

**Strengths:** the strongest identity with portraits hidden; easy department access without an options drawer; large scale and diagonal rhythm create a recognizable studio rather than a dashboard. The portrait has a dedicated lane rather than sitting behind reply text.

**Critique:** more screen area is spent on identity than C. At narrow desktop widths the portrait becomes a smaller contextual mark. Long conversations should compact the masthead after the owner starts work; the production implementation should preserve scroll position and composer focus while doing so. A large welcome composition must not animate every streamed sentence.

Capture: [A desktop](../design/studio-directions-2026-10-24/captures/a-desktop.png), [A at 760px](../design/studio-directions-2026-10-24/captures/a-760.png).

## B — Character-Driven Studio

Actual composition: a continuous four-person department band **is** the main navigation, followed by a split working area: department statement on the left, conversation and composer on the right. Only the selected person receives the stronger ink and accent. It is a navigation strip with one active selection, not a collection of task-status cards.

**Strengths:** clearest ownership and fastest personal access; it makes all four departments visibly present without a contact list or floating sidebar. Their existing silhouettes and postures do the differentiation work. The active state remains readable without art through name, underline, accent and keyboard selection.

**Critique:** the cast band consumes vertical space. It will feel too ceremonial during a dense technical session unless it contracts to a compact department switcher. The first render used rounded panel boundaries and excessive space beneath the tabs; both were removed after actual screenshot review. It remains less typographically distinctive than A when character art is hidden.

Capture: [B desktop](../design/studio-directions-2026-10-24/captures/b-desktop.png), [B at 760px](../design/studio-directions-2026-10-24/captures/b-760.png).

## C — Editorial Experimental Interface

Actual composition: broad horizontal department index, large marginal folio, portrait and department signature in a narrow left opening, a spacious main text spread on the right. Rules, measured spacing and typographic proportion replace card containers.

**Strengths:** strongest sustained reading and research layout; source/evidence material has room to breathe. It suits mixed research, writing, design and engineering work without a game-launcher metaphor. Character art never occupies the conversation column.

**Critique:** the most restrained of the three; by itself it risks returning to the quiet look the owner already found bland. The initial issue number conflicted with navigation; screenshot review moved it to an unused upper-right margin and removes it on smaller screens. Narrow layouts reduce the portrait instead of shrinking body text indefinitely.

Capture: [C desktop](../design/studio-directions-2026-10-24/captures/c-desktop.png), [C at 760px](../design/studio-directions-2026-10-24/captures/c-760.png).

## Selection

**A is the strongest direction to carry forward.** It answers the owner's typography/asymmetry/punch request most directly and is recognizable without character wallpaper. Use its action spine and composition as the primary identity. Carry C's calm reading measure into long working sessions. Keep B's immediately legible department ownership as a compact state, not a permanent four-portrait banner on every page. This selection was carried into the first production increment under the owner's continuous-implementation authorization; it does not establish owner preference approval of every detail or a complete installed redesign.

Avoid solving the problem by piling additional diagonal stickers onto the existing rounded dashboard. A coherent spatial rule is the identity; the art supports it. The earlier literal spiral notebook is not the new primary shell.

## Interactive motion flow

Try **A → Hana → Brief → Studio Room → Conversation**. Department selection moves horizontally according to order. View changes use the same direction rule. The next-chapter button advances forward. Going to an earlier department or view reverses travel.

- Workspace: 44px maximum, 320ms, cubic-bezier(.16,1,.3,1).
- Typographic layer: 20px, 240ms with a 35ms offset.
- Selected character: 24px, 380ms, same easing family.
- Every new navigation cancels the previous animation handles. There is no queue and no input lock.
- App Less motion and OS reduced motion cancel travel entirely. Native focus outlines remain, selection moves with Left/Right/Home/End in the department group, and keyboard focus follows the chosen target.
- Text streaming is not simulated as execution. No tool state, test pass or token balance is fabricated.

For the Hana interaction, enter any text and choose **Try sample reply**. A scripted reply contains inline **Yes, keep it / Not yet** confirmation. Accepting changes the local confirmation text only; no project notebook or SQLite data is touched.

## Evidence

`node test/design-studies-smoke.cjs` passed in real Electron. It checks three compositions, four department selections, four working views, project context, separate unsaved drafts, Hana's inline confirmation, focus, rapid-navigation cancellation, app/OS reduced motion, usable composer width and no horizontal document overflow at 1440 / 1024 / 760 / 430px. Zero renderer errors and no inference. It writes the six linked captures.

Reina visually inspected the actual desktop captures for all three and narrow A/C captures; the test separately verifies all three at all listed widths. Screenshot review establishes composition, not a full accessibility audit or owner preference approval. Production scrolling, long histories, genuine provider events, cross-agent tasks and app integration remain separate acceptance work.

## First production increment

The selected A identity is now applied around the real existing conversation components through `src/headquarters.css`, a final stylesheet import and semantic Shell layout changes. This is separate from the offline study above.

- The existing four Talk-to controls form a vertical department action spine, with short role subtitles. Existing handlers are retained. Four quieter workspace destinations remain: Desk, Notebook, Studio Room and Project library. Settings and contextual More stay accessible.
- The primary shell is an open, borderless stage. The literal spiral binding markup and page-frame presentation are removed. The agent masthead carries the large type; a dedicated portrait margin keeps actual conversation text clear. Existing themes, approved artwork, inspector, composer and menus remain.
- The top header accepts the host UsageBadge component. Unavailable limits remain unavailable, rather than becoming invented token counts.
- Studio Room's heading is restored to normal flow instead of inheriting absolute desk utility positioning. Long room messages use a readable text measure, working artifact links and a stable composer; portraits are suppressed in this technical reading view.
- Focus mode simplifies the department spine and hides art. App and OS reduced motion still suppress spatial travel. No looping animation, new asset generation, runtime rewrite or inference was introduced by this UI increment.

Validation after integration: production build, TypeScript, `test/gesture-smoke.cjs`, `test/studio-work-smoke.cjs` and `test/desktop-smoke.cjs` passed. The gesture test retains its real SQLite approval/editing, all four artwork assets, dropdown positioning, agent motion, reduced motion, focus and 1040px assertions unchanged. The general desktop test retained themes, project type/actions, inspector movement, notes, library, settings and restart.

An additional actual Electron fixture inspected Studio Room at 1040×760 with nine long contributions, a long research title and a long unbroken path. Header remained in normal flow, composer width exceeded 500px, document and thread had no horizontal overflow, and renderer errors were zero. Actual desktop Hana, 1040 Nagi and both ends of the long room were visually inspected. Captures are adjacent to the source folder: `nightshift-hq-hana.png`, `nightshift-hq-1040.png`, `nightshift-hq-room-1040.png`, `nightshift-hq-room-long-thread.png` and `nightshift-studio-work.png`. These are fixture screenshots, not personal conversation exports or live model evidence.

Next UI acceptance work: prolonged real use, owner critique and compact behavior on especially small windows. Preserve runtime/state functionality and apply further changes incrementally; do not rewrite working storage to match a visual study.
