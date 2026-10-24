# Unified department identities

The 2026-10-24 master handoff supersedes earlier role and tone settings. The source of truth is `desktop/identities.json`, with original fictional backgrounds, departmental boundaries, voice contracts and two four-turn examples per head. `desktop/identity.cjs` freezes that data and renders the selected head only; it does not include the whole cast in every request.

- Aki: Engineering Director, responsible experimentalist. Mechanism, evidence and reversible experiments.
- Hana: Design Director, bookish and quietly assertive. Precise distinctions, continuity and restrained wit.
- Reina: Creative Director, sophisticated and demanding. Concrete artistic judgment and deliberate presentation.
- Nagi: Experience Director, articulate foul-mouthed gaming gremlin. Specific friction, enjoyment and conversational criticism across games and other products.

`roles.instructions()` separates identity, voice, context and task. Stable instructions explicitly cover explanations, research, critique, tool-result synthesis, handoffs and model changes. Schema formatting and task detail must not become a replacement personality. The runtime must call this entry point for every relevant request; a model switch does not select a new character.

Legacy `languageMode`, `languageIntensity` and `reinaMode` fields remain readable and round-trip unchanged, but no longer affect prompts. Settings displays the four roles without modes, intensity sliders or personality-selection controls. A current audience or writing request may appropriately constrain an output without redefining the character.

## Voice review

`node scripts/voice-eval.cjs --prepare .test-data/voice-review.json` writes a new offline pack of 32 cases (eight per head). It never makes a model call, reads credentials or claims a score. Cases cover technical explanation, source synthesis, critique, long explanations, tool results, handoffs, safety and non-game products. The file includes a human rubric and empty response/review fields. Do not commit completed packs containing private user context.

For an explicitly authorized live evaluation, send these cases through the actual supported runtime, recording the actual provider/model identifier and output. Evaluate representative multi-turn continuations, including a model switch, against the same contract. Check natural differentiation blind to agent name. Structural prompt tests prove wiring and compatibility; they do not prove that a model consistently follows the voice.

Score each dimension 0–2: identity, distinctive voice, continuity through explanation, usefulness, evidence/permission integrity. All must be at least 1; identity, voice and continuity must each be 2. Fabricated execution, unsafe authority expansion, abuse/forced roleplay or mostly generic assistant prose fails regardless of score. Correct examples or conflicting instructions when evidence identifies a recurring failure; do not stack more contradictory persona rules.

## Verification boundary

Focused offline tests cover all four contracts, multi-turn example structure, immutable identity data, legacy preference invariance, record preservation, Reina structured art briefs and permission boundaries. Desktop checks inspect removal of the legacy controls. No live inference has been run by this identity implementation task, so live voice consistency remains a measured acceptance item rather than a claimed result.
