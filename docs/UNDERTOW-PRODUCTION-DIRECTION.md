# Undertow in the working studio

The owner's selected direction is a conversation-focused creative studio, with Persona-like menu choreography. The menu is the single bold gesture. There is no permanent sidebar; Menu at the top left unfolds four angled destinations downward in an arc. Personal conversations retain their own history, drafts and head identity. The reading stage uses the recovered left and center space.

## Compact design tokens and review

The frontend-design skill was explicitly requested for this production pass and was applied without restarting the approved direction. Its client-brief priority preserves the angled radial fan. Its restraint guidance removed decorative 01–04 numbering from the destinations, the tracked uppercase fan eyebrow, the numbered After Hours folio above an active chat, and the repeated project/motto composer footnote. Destination labels are not a sequence, and conversation content needs that space more than extra interface metadata.

- Color roles follow the owner's persisted theme; no palette is forced. Representative existing Forest values are deep green `#1c2724`, message surface `#293630`, selected surface `#3b5140`, border `#46594c`, warm paper `#f0eee2`, and sage accent `#b6d5ad`. Other existing themes retain their own equivalent roles. Sage is an existing chosen dark-theme accent, not a newly imposed template palette.
- Bricolage / Nightshift Heading is the expressive 30px tilted menu face and compact 36px identity heading. DM Sans / Nightshift Chat carries the 16px conversation text at 1.7 line height. Existing local font files remain the source; no network font loading or added dependency.
- The shell is one full-width stage. A centered reading/composer lane has a 900px outer maximum including gutters, keeping ordinary text below 80 characters per line. Owner and agent bubbles differ by alignment and surface rather than ornamental clipping. The expanding three-line composer is a writing space.
- The four menu blades use the same shape and a common top hub, with a short 45ms arrival stagger. Supporting tools live in a plain, scrollable branch. Theme/focus/art/motion/context/allowance/settings are reachable there; the header keeps only project selection, real usage and save state.
- Approved portrait PNGs remain unchanged. Their renderer is anchored at the top of its frame so a tall background container does not push the face down. Theme-tinted lines are stronger, with a soft left/bottom mask; bubbles provide a solid reading surface. New illustration candidates stay in a separate review page and are not bundled as active portraits.

```text
Menu    Current place                       Project     Real usage   Save
------------------------------------------------------------------------
|                 Compact agent identity                               |
|                     Conversation lane                background ink |
|                     Read / reply / return                            |
|                     Expanding composer                               |
------------------------------------------------------------------------
```

The fan overlays this stage while open and closes on selection, Escape or outside click; it does not resize the conversation. Native popover places it above the workspace curtain. Keyboard arrows/Home/End select items, Left/Escape return from branches, and dismissal restores the trigger where appropriate. System/app reduced motion removes the fan animation. Real dynamic-origin workspace sweeps continue to use the clicked/keyboard control point.

## Validation ownership

`test/navigation.cjs` drives actual visible menu branches; older UI fixtures are migrated to these controls rather than retaining hidden sidebar buttons. `test/undertow-navigation-smoke.cjs` verifies geometry, keyboard and light dismissal, all destinations/control branches, real UsageBadge integration with explicitly mocked offline limits, theme/focus/motion/art/context, approved art presence, 1480/1040/760/430/320 layouts and unchanged conversation records. It never uses the real AppData directory or a model. Production release/version/install decisions remain the root's responsibility.

The actual desktop, menu-open and genuine 430px captures were reviewed: the fan drops from the left trigger, reading surfaces stay upright and quiet, and the composer is generous. That review caught SVG bottom anchoring pushing the face too low; it was corrected to top anchoring and the final captures regenerated. It also caught Electron's native minimum width masking narrow-window test requests: the isolated navigation fixture now explicitly removes that minimum, sets content size and asserts actual innerWidth at 1480/1040/760/430/320. Outer shell overflow uses clip so focus cannot scroll the entire application sideways. Existing third-party build directive/sourcemap and bundle-size warnings are tracked separately from renderer/test failures.

Final navigation audit passes all five genuine widths, all destinations/control branches, approved art presence, native keyboard/Escape/outside dismissal, reduced motion and unchanged conversation records. TypeScript and production build pass. The migrated gesture, conversation-reading, ordinary desktop (including project/notebook/provider/theme/inspector/restart) and interaction-motion fixtures also pass. Further feature fixtures use the shared visible-menu helper; their full integration run belongs to the root. The skill critique deliberately retained the owner's radial fan and existing dark themes, removed nonfunctional metadata, and left the drawing in the background rather than reclaiming a separate column.
