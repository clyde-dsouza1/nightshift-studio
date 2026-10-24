# Reina / three menu studies

Updated 2026-10-25. Review artifact: `designs/reina-menu-studies/index.html`. This is separate from the installed 0.14.1 application. No production code, package, provider or real studio data file changed by this study.

## Three compositions

1. **Undertow — recommended for the strongest Persona-like menu identity.** Large angled pause-menu commands, condensed italic display type, upright conversation text and petrol/citron/apricot colors. A clicked-command-origin chevron expands inside the center stage, then exits right. Navigation and project controls remain visible. Tradeoff: the expressive menu consumes horizontal space.
2. **Signal — person-first orbital navigation.** Destinations orbit a heavy rounded grotesk title; aubergine/apricot/lilac colors. A circular reveal grows from the clicked command inside the center stage. Tradeoff: orbit labels require a conventional keyboard order and compact layout on narrow windows.
3. **Fieldwork — editorial notebook index.** Horizontal numbered section titles, strong grotesk headings, graphite/butter/sage colors and a quiet ruled notebook. A paper leaf travels right to left inside the center stage. Tradeoff: quieter at rest; selection marks and choreography carry more of its personality.

Each concept has personal channels for Aki/Nagi/Hana/Reina, a sample group conversation with mention insertion, an editable notebook, Hana's inline consent, archive navigation, settings, project context, Enter/Shift+Enter, Escape/back and 1–4 navigation. Scripted replies are explicitly labeled; no model/provider is connected. Notebook, messages, per-channel drafts and appearance preferences persist only in browser local storage. Project selection is visual context, not isolated application project storage. Keeping Hana's note is idempotent across navigation/reload.

The right-side Studio trigger opens a compact radial utility fan: Atmosphere, Motion, Settings. Entries unfold from a common hub with 45ms stagger, an angled selection treatment and a drawn orbit. Arrow keys/Home/End select; Escape/light dismissal close; focus returns to the trigger. The fan adapts down to a 320px desktop window and honors operating-system reduced motion. This fan geometry is an original Nightshift adaptation, not a claim that Persona 3 Reload has this exact dropdown.

Reserved typing rows show three animated dots and short agent-specific phrases, including Nagi's “ragequitting this sentence… trying again.” The owner message appears immediately; scripted completion remains attached to its original channel after navigation. Group portraits follow the pending responder. Drafts remain editable while waiting; reduced motion makes dots static. These labels illustrate presentation only and do not report actual model/tool activity.

Motion uses native Web Animations and a clipped, isolated central curtain. Navigation cancels previous timers/animations; generation tokens prevent stale callbacks replacing a later scene. The main menu only replays its entrance on initial load/design changes. Reduced motion cancels active effects immediately. Settings traps Tab and restores its opener. Approved drawings occupy a stronger internal right lane with a solid blending surface so no rectangular image backdrop appears. Portraits and fonts reference `../../public/art/gesture/` and `../../public/fonts/`; preserve these paths when relocating the artifact.

## Sources and attribution

- [Famitsu's direct Persona 3 Reload developer interview](https://www.famitsu.com/news/202311/29325647.html): depth, theatrical character/menu staging and clear selection hierarchy. Existing `RELOAD-DIRECTION.md` records the broader representative screenshot inspection and its limits.
- [Actual menu transition walkthrough](https://www.youtube.com/watch?v=fXgKcM20M08): reference for scene changes; no video or game assets are embedded or downloaded into this artifact.
- [Motion](https://github.com/motiondivision/motion), MIT license: reviewed the primary repository's native-animation and sequence/stagger capabilities. The study implements its own small stagger/interrupt lifecycle, without copying or loading library code.
- [Barba](https://github.com/barbajs/barba), MIT license: reviewed the primary repository's explicit transition lifecycle pattern. The study implements its own local leave/enter sequence; no Barba code is incorporated.
- Local `interactive-explorations` skill: applied its self-contained, meaningful-interaction, keyboard/reduced-complexity and preview principles. No remote skill instructions downloaded or executed.

No Persona portraits, logo, music or screenshot assets are included. No added dependencies, downloads, hosted services or runtime network requirements. The visual work is an original Nightshift interpretation, not a reproduction of every Persona submenu.

## Validation boundary

`node test/reina-menu-studies-smoke.cjs` passes for all three palettes/layouts, loaded art/fonts, central-only effects, rapid page/agent intent, channel drafts, immediate owner messages, distinctive typing and correct delayed delivery, persisted note consent, radial keyboard/focus/light dismissal, 1480/1040/760/430/320 windows and reduced motion. Captures include all three designs plus radial-menu, typing and mobile states. No renderer errors or model calls. The 137 unit tests, TypeScript, production build and ordinary desktop smoke also pass; build retains existing third-party directive/sourcemap and bundle-size warnings.

Cleanup removed 34 old installer/blockmap files, 35 logs and 7 obsolete helper files: 2,246,721,800 bytes. Current installer hash matches; current blockmap/feed/unpacked build, source, art/fonts and small validation JSON remain. No installed app or AppData files were touched. Automatic approval review rejected the broad recursive fixture cleanup with only “blocked by policy”; the remaining fixture directories were retained. Exact summary: `docs/CLEANUP-2026-10-25.json`.

The reference board is at `designs/reina-menu-studies/references.html`; its external images are optional internet references. Next production action remains porting the reviewed direction in a small verified increment, preserving provider/data/engine behavior and canonical phase numbering.
