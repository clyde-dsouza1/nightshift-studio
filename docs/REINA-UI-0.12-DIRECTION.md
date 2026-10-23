# Reina — Cut-paper Field Notes

Owner choice: bold typography, asymmetric layouts and punchy transitions, retaining the muted dark notebook palette. This direction builds on the original C / Gesture Notes characters and does not rename Nagi or substitute a new cast. The review was conducted by a Reina art-direction subagent in this chat; it does not establish that the reported broken in-app Codex/Reina connection works.

## Focused reference set

| Primary/creator reference | Observable principle | Original Nightshift application |
| --- | --- | --- |
| [Persona 5 Royal — ATLUS](https://p5r.jp/) | Angled labels, strong type-scale changes, cropped character shapes and overlap establish hierarchy. | Large persistent agent identity, assertive active bookmark, quiet reading column. No Persona artwork, exact layout or red/gold color system is copied. |
| [The Public Theater 2014–2015 — Paula Scher and Kirstin Huber, Pentagram](https://www.pentagram.com/work/the-public-theater-2014-2015-campaign) | Alternating skewed type bands create a repeatable rhythm. | One clipped paper geometry repeats in selected navigation, active bookmarks and section folios. Body text stays horizontal. |
| [Open Public — Paula Scher, Pentagram](https://www.pentagram.com/work/the-public-theater-open-public-campaign/story) | Large type and cropped figures can coexist with meaningful negative space. | Portraits get a dedicated margin; the reading column keeps clear space around long replies. |
| [Motion — Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/motion) | Brief, purposeful movement should preserve interaction and accessibility. | Interruptible directional page changes, a delayed masthead fade, restrained selection and save feedback; no scroll hijacking. |

These sources informed art-direction decisions. They are not imported design templates, app assets or a claim of a perfect Persona reproduction.

## Audit and selection

The 0.11 populated conversation lost its large typography after the welcome screen. Small title/Tools/status elements floated apart, the rounded frame carried most of the composition, and the faint portrait had no clear spatial role. More animation would not fix that hierarchy.

Chosen system: charcoal #151719, surface #1D2024, warm ivory #E3DED3; one active accent: lavender #B6A2C7, terracotta #C19A86 or moss #A6B09A. Existing six themes still work. Bricolage Grotesque remains the approachable display face; DM Sans handles long reading. No extra font or animation dependency was necessary.

## Implemented composition

- Persistent 47–68px agent masthead, condensed at shorter window heights. The agent selector sits beside the large name; Tools/status form one utility group.
- Compact, stable studio navigation with short visible Notebook/Settings labels and their full accessible names.
- One clipped ivory paper-band motif, shallow angle, restrained offset. No unrelated decorative dash or extra collection of tape/stars/polygons.
- An approximately 260–320px desktop portrait margin. Portrait face remains sharp and visible; lower contours fade. Text never sits behind the face. Small windows reduce or hide the margin instead of shrinking the reading column indefinitely.
- One lighter page silhouette instead of multiple heavy rounded frames. Composer/dialogs retain softer corners.
- Hana's confirmation stays inline. Feature Atlas is contextual to Notebook and a kept Hana note, with no fifth permanent destination.

## Motion

Directional chapter/agent movement: 280ms, 36px maximum translation, cubic-bezier(.16,1,.3,1). Masthead fade follows after 45ms. Prior animations are cancelled on rapid view/agent changes. Selected strip reveal: 180ms; meaningful save stamp: 320ms. Streaming text does not retrigger page entrances. Reduced motion and Focus mode suppress travel/rotation. No continuous pointer tracking or artificial scrolling.

## Review and refinement

Reina inspected the actual populated 0.12 desktop capture. First review: hierarchy and portrait visibility were materially improved; remaining issues were accidental navigation wraps, duplicate small/large agent names, scattered utilities, a heavy bottom rim, inconsistent paper geometry and a tight art/text boundary. These were refined in production. Static captures establish composition/readability; desktop interaction checks separately cover motion and reduced motion.

The visual language should remain recognizable with portraits hidden. Long-session comfort and the owner's subjective visual preference still need real use; automated checks cannot establish those.
