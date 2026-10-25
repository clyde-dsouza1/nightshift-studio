# Portrait review study

Open `index.html` for a separate, local illustration review. Original and candidate portraits remain distinct. Preferences and notes are saved only in this page's local browser storage (`nightshift-portrait-review-v1`). Export creates a Markdown review; reset and clear can be undone during the session. No controls promote artwork or call the application backend.

## Visual direction

The page treats drawings as large sheets on the approved Undertow desk. Two aligned sheets make gesture, face and crop comparisons immediate; a quiet character rail preserves room for the art. Natural white belongs to the drawings, while the warm paper token belongs to interface text. Compact preference controls sit below the drawings so selection cannot masquerade as app installation.

- Desk `#102127`, deep desk `#0a151b`, citron `#d4e886`, apricot `#eea087`, paper `#f1ead8`, art white `#ffffff`.
- Local Bricolage carries character names and the short headline; local DM Sans carries controls, notes and critique.
- Left alignment, paired sheets, restrained borders, one principal composition. Mobile retains the side-by-side comparison and offers full drawing enlargement.
- The desk tint uses inverted monochrome ink with screen blending. It is a visual simulation, not production rendering. The app crop is also approximate and does not alter source files.

## Artwork and provenance

The four candidate PNGs were generated with built-in ImageGen on 2026-10-25 from the corresponding original portraits. Full generation prompts are in [prompts.json](prompts.json). Original identity and the approved broken ink gesture style are the invariants. Candidates have not been approved or installed.

Reina's review notes are embedded per character: Aki needs 5–8% breathing room; Hana needs pencil/page contact checked; Nagi's crop should prioritize face and headphone hand; Reina needs a folio-edge and gray-page tint comparison.

## Verification

Run `node test/character-review-smoke.cjs` from the application root. It launches this page through the existing isolated Electron preview entry with a fresh temporary profile, exercises review actions, exports notes, checks assets and responsive geometry, and saves desktop/mobile screenshots here. It never opens production application data.
