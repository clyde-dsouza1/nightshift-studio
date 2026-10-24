# RELOAD direction / Reina review

2026-10-24. This pass replaces the prior paper/lavender shell with a new oceanic workstation. Four main destinations and existing actions remain. It is an original Nightshift interface inspired by Persona 3 Reload's visual grammar, not a claim that the entire game UI has been reproduced.

## Sources actually inspected

- [Famitsu's direct interview with art director Tomohiro Kumagai, director Takuya Yamaguchi and producer Ryota Niitsuma](https://www.famitsu.com/news/202311/29325647.html), 2023-11-29. The interview distinguishes Reload's underwater depth, gradients, reflections and drifting quality from Persona 5's pop-punk speed. It also stresses fast response and readable localization. Browser inspection included the published images below, not only search snippets.
- [SEGA's official Persona 3 Reload site](https://asia.sega.com/p3r/en/). Viewed the official feature/system battle image, whose circular command forms and white/cyan emphasis informed the separation of commands from reading content.
- [SEGA's official 2025-10-24 article](https://www.sega.jp/topics/detail/251024_2/) references CONFIG and contains screenshots. Its direct Config images returned HTTP errors in both the web tool and browser; these images were **not visually reviewed**.
- [PlayStation's direct developer interview](https://blog.ja.playstation.com/2024/02/01/20240201-p3re/) was found as corroborating first-party interview context. This pass does not claim its images were inspected.

## Reference matrix

Famitsu includes both development concepts and preview images. The distinctions matter: an attractive discarded concept is not evidence of a shipping menu. None of these images are downloaded into or bundled with the application.

| Family | Inspected reference | Observation / application | Coverage limit |
| --- | --- | --- | --- |
| Main menu | [Published blue main-menu composition](https://www.famitsu.com/images/000/325/647/y_6565605bcae6b.jpg), [earlier floating-panel concept](https://www.famitsu.com/images/000/325/647/l_6565605b915ac.jpg), [early modular concept](https://www.famitsu.com/images/000/325/647/y_6565605b9a179.jpg) | Dense italic type follows an angled trajectory; white selection blade interrupts cyan labels; enormous cropped type is atmosphere. Nightshift uses a curved department rail, staggered agent names, a white selection blade, cyan destination bands. | Published concepts/previews, not a complete final-state walkthrough. |
| System | [System / rollback image](https://www.famitsu.com/images/000/325/647/y_6565605bafe49.jpg) | Giant numeral and cropped SYSTEM word make the page itself a composition; menu has a strong selected band. Settings now has a separate vertical category rail, a large heading and an open detail sheet instead of dashboard cards. | Specific submenus are not all visible. |
| Equipment | [Equipment list/detail image](https://www.famitsu.com/images/000/325/647/y_6565605bce88d.jpg) | Repeated dark rows and clear white selected state sit beside a separate detail area. Library becomes a horizontal inventory list; notes become a tall selection rail plus a quiet editor. | Nightshift uses actual files/notes, not game equipment. |
| Status | [Status/list concept](https://www.famitsu.com/images/000/325/647/l_6565605bb7e42.jpg) | Compact row identity and numerical information remain aligned despite expressive surroundings. Group members have compact identities; messages retain stable reading alignment. | Development concept, no claim of final status-screen fidelity. |
| Social links | [Commu/list concept](https://www.famitsu.com/images/000/325/647/l_6565605ba3d6b.jpg) | Clear selected row and large background letterforms support a character-led list. Applied as subdued destination-specific atmospheric type. | Development concept, not every final Social Link state. |
| Battle commands | [SEGA official system image](https://asia.sega.com/p3r/en/resources/img/top/feature_modal/feature2_ss1_b331067ecccb15dd88f1397af612ac3b.webp), [earlier battle concept](https://www.famitsu.com/images/000/325/647/l_6565605b87ce4.jpg), [another command concept](https://www.famitsu.com/images/000/325/647/y_6565605b8c904.jpg) | Curved commands and portraits occupy distinct zones. Nightshift keeps commands at the edges and the conversation in a stable center. | Static screenshots do not verify timing. |
| Skill / Item / Persona | Root inspected actual Skill member selector (~0:15), Persona list (~0:45), and Status (~1:07) in the [gameplay menu walkthrough](https://www.youtube.com/watch?v=fXgKcM20M08). Also inspected [Item / Skill Card dual-list capture](https://www.siliconera.com/wp-content/uploads/2024/01/persona-3-reload-skill-cards-menu.jpg?resize=1200%2C675). | Stable list rows, strong selected strips, dramatic art in a separate lane. | Representative states, not every nested detail or character variation. |
| Quest / Calendar / Map | Root inspected Quest list (~1:15) in the same walkthrough; actual [Calendar](https://megatenwiki.com/wiki/File:P3R_Calendar_Screenshot.png) and [City Map](https://megatenwiki.com/wiki/File:P3R_Tatsumi_Island_Map_Screenshot.png) captures. | Task rows keep aligned status; calendar uses a large curved field and oversized number; map separates selection from spatial detail. No fake calendar/map feature added. | Representative screenshots, not every state. |
| Config | Root visually inspected the [actual control-remapping capture](https://i0.wp.com/caniplaythat.com/wp-content/uploads/2024/03/persona-3-reload-controls.jpg?resize=800%2C450&ssl=1) from [Can I Play That](https://caniplaythat.com/2024/03/29/persona-3-reload-accessibility-review/). | Hierarchical categories and aligned control rows, large background CONFIG lettering. Settings retains actual provider/storage/appearance/tool actions. | Not every Config subtab; original official-image fetch was blocked. |

Root follow-up broadened the review to representative states from all nine main pause-menu families: Skill, Item, Equip, Persona, Stats, Quest, Social Link, Calendar and System, plus Config, map and compendium examples. This is not an exhaustive walkthrough of every nested setting, shop, character variation, confirmation or transition. Do not report every possible menu/state reviewed.

## Critique and resulting changes

The previous pass was a notebook layout with louder lettering. A blue recolor alone would repeat that mistake. The replacement removes cut-paper silhouettes and uneven rotations as the primary language. A curved ocean rail, layered depth rings, condensed italic display face, white selection blades, and destination-specific large background words now establish the identity.

- **Conversation:** oversized identity, a quiet message lane, character art isolated at the edge, curved low composer. No display type inside long replies.
- **Group room:** a compact participant strip, separate owner/agent bubbles, reply affordances, small expandable metadata and a visible shared composer. Actual orchestration is implemented separately; decorative activity never fabricates a turn.
- **Notes:** inventory-like selection rail beside an inset editing surface. The title and body remain ordinary editable text.
- **Library:** a horizontal inventory with a stable file-information lane instead of interchangeable dashboard cards.
- **Settings:** a vertical system-category list and an open detail sheet, with a distinct visual hierarchy from chat and notes. Tabs return to a horizontal strip on narrow windows.
- **Palette:** Blue Hour is a new explicit theme: ocean ink #041733, cobalt sidebar #073f91, cyan #48dcf5, ice-white #effaff. The other dark themes remain selectable and reuse the new geometry.
- **Motion:** another focused implementation owns the clicked-tab origin arrow. Decorations do not delay navigation, capture input, or animate continuously. Focus and reduced-motion settings retain their meaning.

No copyrighted portraits, logos, music, game screenshots or menu assets are incorporated. Existing approved Nightshift line portraits remain. This pass does not generate new character artwork.

## Verification

Initial replacement: production build and existing Gesture UI smoke passed (inline consent, edit persistence, four portraits, dropdown placement, focus, reduced motion, 1040px layout; no inference). Final visual captures use real Electron renderer and isolated sample records, never production studio data. Capture paths and final results are appended after inspection below.

## Root follow-up observations

Additional actual captures were inspected through a temporary browser tab, not downloaded or bundled. The [main menu with Item selected](https://www.siliconera.com/wp-content/uploads/2024/01/persona-3-reload-item-menu.jpg?resize=1200%2C675) uses cyan categories with a red/white selection interruption. The [Social Link list](https://megatenwiki.com/wiki/File:P3R_Social_Link_Menu_Screenshot.png) separates a tight left list from a large character field. The [Persona Compendium](https://megatenwiki.com/wiki/File:P3R_Persona_Compendium_Screenshot.png) is a different menu family from the pause Persona list; both were examined, and they are not conflated. Third-party pages host direct game captures; their prose was not treated as developer guidance.

Resulting practical correction: the group channel title is compact and its composer grows with content, preserving conversation space at 1040px. Pending responses remain explicit, and reading older messages is not interrupted by forced scrolling. These interaction choices are Nightshift-specific rather than copied game mechanics.
