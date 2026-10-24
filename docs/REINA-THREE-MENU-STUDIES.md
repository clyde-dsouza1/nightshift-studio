# Reina / three menu studies

2026-10-24. Review artifact: `designs/reina-menu-studies/index.html`. This is deliberately separate from the installed application. No production code, package, provider or data file changed by this study.

## Three compositions

1. **Undertow — recommended for the strongest Persona-like menu identity.** Large angled pause-menu commands follow an arc. A clicked-command-origin chevron expands across the whole page, then exits right. Condensed italic display type, upright conversation text, a separate portrait lane. Tradeoff: menu consumes horizontal space; collapse it during sustained reading in a production implementation.
2. **Signal — person-first orbital navigation.** Destinations orbit a central title; Georgia italic and circular selection fields give it a different typography and layout. A circular reveal grows from the clicked command before leaving right. Tradeoff: orbit labels require a conventional keyboard order and compact layout on narrow windows.
3. **Fieldwork — editorial notebook index.** Horizontal numbered section titles, left margin metadata and a quiet ruled notebook. A paper leaf travels right to left, rather than the other concepts' outward/rightward expansion. Tradeoff: quieter at rest; selection marks and choreography carry more of its personality.

Each concept has working personal channels for Aki/Nagi/Hana/Reina, a sample group conversation with mention insertion, an editable notebook, Hana's inline write/keep-talking confirmation, archive navigation, a settings overlay, project selection, three muted dark atmospheres, Enter/Shift+Enter behavior, Escape/back and 1–4 navigation. Scripted replies are explicitly labeled. No model/provider is connected. Notebook and added sample messages are stored only in the browser's local storage. Project selection is visual context only, not isolated application project storage.

Motion uses native Web Animations. Navigation cancels previous timers/animations; each transition has a generation token so stale callbacks cannot replace a later scene. Controls remain live during movement. Reduced motion is driven by the operating system or the overlay toggle, and cancels active effects immediately. Settings traps Tab focus and restores the opener on close. Portraits reference approved local assets at `../../public/art/gesture/`; preserve or rewrite that path if relocating the artifact.

## Sources and attribution

- [Famitsu's direct Persona 3 Reload developer interview](https://www.famitsu.com/news/202311/29325647.html): depth, theatrical character/menu staging and clear selection hierarchy. Existing `RELOAD-DIRECTION.md` records the broader representative screenshot inspection and its limits.
- [Actual menu transition walkthrough](https://www.youtube.com/watch?v=fXgKcM20M08): reference for scene changes; no video or game assets are embedded or downloaded into this artifact.
- [Motion](https://github.com/motiondivision/motion), MIT license: reviewed the primary repository's native-animation and sequence/stagger capabilities. The study implements its own small stagger/interrupt lifecycle, without copying or loading library code.
- [Barba](https://github.com/barbajs/barba), MIT license: reviewed the primary repository's explicit transition lifecycle pattern. The study implements its own local leave/enter sequence; no Barba code is incorporated.
- Local `interactive-explorations` skill: applied its self-contained, meaningful-interaction, keyboard/reduced-complexity and preview principles. No remote skill instructions downloaded or executed.

No Persona portraits, logo, music or screenshot assets are included. No added dependencies, downloads, hosted services or runtime network requirements. The visual work is an original Nightshift interpretation, not a reproduction of every Persona submenu.

## Validation boundary

Focused Electron verification passes for all three directions: portrait loading, rapid navigation and returning to the current page during a transition, mentions, Enter, inline consent and editable notebook, settings/Escape, 1040px width and reduced motion. Screenshots were inspected. Root fixed stale navigation cancellation, decorative title/menu overlap, opaque portrait backgrounds and programmatic horizontal scrolling. These are scripted review studies, separate from production. A visual reference board is at designs/reina-menu-studies/references.html; its external images are optional internet references.
