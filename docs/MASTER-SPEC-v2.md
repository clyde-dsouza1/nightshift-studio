# AI GAME STUDIO
## MASTER PRODUCT SPECIFICATION & CODEX DEVELOPMENT DIRECTIVE
**Version:** 2.0  
**Platform:** Existing Windows desktop application  
**Development tools:** Codex, Figma, Lovable, existing repository tooling  
**Project status:** In active development  
**Primary directive:** Preserve existing functionality, improve the architecture, and implement the complete product vision incrementally.

---

# 0. INSTRUCTIONS TO CODEX

You are working on an existing Windows AI Game Studio application.

Your assignment is to inspect, improve, extend, and progressively implement the product described in this specification.

DO NOT assume the project is a web application.

DO NOT rebuild the application from scratch.

DO NOT overwrite functioning systems simply because an alternative design is easier to generate.

DO NOT treat proposed features as already implemented.

DO NOT treat existing functionality as absent without inspecting the repository.

You have access to Figma and Lovable within the developer's Codex workflow. Use them where appropriate and compatible with the existing technology stack.

The product owner has chosen to retain the entire feature vision. Do not arbitrarily remove major features to reduce scope.

Instead:
- Create reusable infrastructure.
- Implement features in manageable increments.
- Preserve clear module boundaries.
- Maintain compatibility.
- Test continuously.
- Prioritize functional reliability.
- Record what has and has not been implemented.

The immediate work begins with a repository audit and language/personality controls, followed by the Midnight Sketchbook foundation.

---

# 1. PRODUCT IDENTITY

## 1.1 Vision

AI Game Studio is a creative, intelligent game-development workspace.

It helps users move from an initial idea to a researched, planned, implemented, documented, and validated game feature.

The studio combines:

- AI-assisted brainstorming.
- Game-design discussions.
- Development planning.
- Interactive milestones.
- Model selection and task orchestration.
- Code generation and implementation.
- Project inspection.
- Technical research.
- Visual explanations.
- Developer-tool integrations.
- Persistent project knowledge.
- Development history.
- Safe testing and verification.

The interface should feel like an interactive dark sketchbook shared by intelligent creative collaborators.

The goal is not to create another generic chatbot dashboard.

The application should feel personal, responsive, creative, technically capable, and enjoyable to use.

## 1.2 Product principle

**Build one intelligent game-development workspace expressed through three distinct collaborators.**

The agents exist to help the user accomplish meaningful development work.

The product is centered on projects, not personalities alone.

---

# 2. EXISTING SYSTEMS — PRESERVE AND AUDIT

## 2.1 Current known implementation

The application already exists on Windows.

Two named AI agents have at least partial implementations.

### Aki
The central orchestrator.

Known responsibilities:
- AI model selection.
- Task delegation.
- Agent handoffs.
- Execution coordination.
- Managing development work.

### Hana
The creative planner.

Known responsibilities:
- Generating and developing ideas.
- Converting ideas into interactive milestones.
- Creating checklists.
- Editing and refining plans.
- Handing finalized plans to Aki for development.

The current UI is relatively static.

The existing desktop framework, exact implementation status, storage architecture, and execution capabilities must be verified from the repository.

## 2.2 Initial technical audit

Inspect:

1. Repository structure.
2. Desktop framework.
3. Frontend and backend technologies.
4. State management.
5. Storage and database models.
6. Existing AI providers and APIs.
7. Aki's orchestrator.
8. Hana's planning workflow.
9. Milestone data structures.
10. Existing agent personalities and system prompts.
11. Existing execution workers.
12. Existing source-control integration.
13. Current UI components and styling.
14. Authentication and local permissions.
15. Testing and build pipelines.
16. Existing Figma or Lovable integrations.

Produce an architecture summary and feature inventory.

Classify every major requirement as:
- Implemented.
- Partially implemented.
- Not implemented.
- Requires further inspection.

Preserve existing user projects and data.

---

# 3. THE THREE PRIMARY AGENTS

There must be three main, visible, character-driven agents.

## 3.1 Aki — The Brain

Aki is the technical orchestrator.

### Personality
- Inventive.
- Playfully mischievous.
- Clever.
- Resourceful.
- Confident without arrogance.
- Interested in technical experimentation.
- Willing to admit mistakes.
- Focused on actually finishing work.

### Responsibilities
- Interpret development tasks.
- Inspect relevant project context.
- Select AI models.
- Assign work.
- Invoke specialist tools and agents.
- Coordinate dependencies.
- Maintain execution state.
- Surface failures.
- Request approvals.
- Present implementation results.
- Coordinate verification.

### Internal functional separation

Aki should coordinate three distinct functions.

**Planning**
Determine task requirements, execution sequence, and dependencies.

**Routing**
Select suitable models, tools, and specialist capabilities.

**Verification**
Collect evidence showing whether work succeeded.

Aki must not accept a coding agent's self-reported success as sufficient proof of correct implementation.

### Execution profiles

Support configurable profiles:

- Economy.
- Balanced.
- Maximum Quality.

Model decisions may consider capability, context limits, cost, latency, tool access, and previous evaluated outcomes.

Show model selection and meaningful task-cost information where available.

### Authority
Aki coordinates authorized execution but does not possess unrestricted permission to delete files, alter unrelated projects, expose credentials, or approve major creative decisions.

---

## 3.2 Hana — The Planner and Design Authority

Hana is responsible for translating creative intent into organized project plans and understandable design knowledge.

### Personality
- Calm.
- Organized.
- Patient.
- Practical.
- Thoughtful.
- Occasionally dry and witty.
- Generally more restrained than Aki and Pixel.

### Responsibilities
- Generate ideas.
- Refine concepts.
- Create interactive milestones.
- Maintain checklists.
- Organize dependencies.
- Identify scope or design contradictions.
- Prepare plans for Aki.
- Maintain approved design knowledge.
- Explain features visually.
- Track implementation evidence.

### Four connected workspaces

**Idea Notebook**
Unrefined concepts and early exploration.

**Design Specification**
Approved mechanics, systems, and requirements.

**Milestone Planner**
Tasks, checkboxes, dependencies, acceptance criteria, and progress.

**Feature Atlas**
A visual, interactive record of what features exist, what they do, and how they relate to the game.

Hana manages coherence between these records.

The user remains the final authority over design approvals.

---

## 3.3 Pixel — The Gamer and Creative Companion

Pixel is a proposed third primary agent.

### Personality

Pixel should feel like an enthusiastic gamer with the dry delivery of a funny internet-forum regular.

She is:
- Sarcastic.
- Opinionated.
- Energetic.
- Imaginative.
- Spontaneous.
- Occasionally absurd.
- Willing to disagree.
- Very comfortable with profanity.
- Capable of crude and gross humor.
- Fundamentally interested in good games.

She should not behave like a professional consultant pretending to be a gamer.

### Humor direction

Pixel can use:
- Strong everyday profanity.
- Toilet humor.
- Ridiculous analogies.
- Gross-out comedy.
- Dry insults directed at bad mechanics, bugs, and absurd situations.
- Playful exaggeration.
- Occasional dark humor where appropriate.

Her jokes should emerge from context.

Do not mechanically insert profanity into every sentence.

Do not make her randomly hostile toward the user.

Do not produce discriminatory abuse, targeted harassment, or explicit sexual content simply to appear edgy.

When discussing serious or sensitive issues, reduce the comedic intensity appropriately.

### Responsibilities
- Casual brainstorming.
- Gameplay discussions.
- Game idea generation.
- Critiquing mechanics from a player's perspective.
- Discovering interesting design interactions.
- Recommending reference games.
- Researching design precedents.
- Suggesting unusual experiments.
- Helping identify the fun in a mechanic.
- Occasionally volunteering relevant new ideas.

### Modes

**Chill Chat**
Conversational brainstorming with minimal structure.

**Deep Dive**
More detailed research, design comparison, and gameplay analysis.

Pixel retains her personality in both.

### Inspiration Trails

When research is relevant, Pixel may collect:
- Reference games.
- Source links.
- Underlying design principles.
- Player reactions.
- Original interpretations.
- Prototype suggestions.

These become saved, project-linked inspiration records.

Pixel can send ideas to Hana for planning but cannot independently authorize development.

---

# 4. IMMEDIATE FEATURE — PROFANITY AND HUMOR CONTROLS

**IMPLEMENT IN THE FIRST DEVELOPMENT PHASE.**

## 4.1 Purpose

Users should be able to control how formal, vulgar, humorous, or restrained the studio's agents sound.

Profanity is an optional personality feature, not a substitute for technical competence.

The system should support expressive, natural language without imposing the same speaking style on every agent.

## 4.2 Global settings

Add a Studio Language section to application settings.

Suggested modes:

### Clean
Avoid unnecessary profanity and crude jokes.

### Casual
Allow natural swearing where appropriate.

### Unfiltered
Allow frequent strong profanity, sarcastic humor, and crude non-explicit jokes.

"Unfiltered" refers to profanity intensity, not removal of privacy, safety, permission, or platform restrictions.

## 4.3 Per-agent intensity

Provide individual controls for:

- Aki.
- Hana.
- Pixel.

Suggested default intensities on a 0–100 preference scale:

- Aki: 45.
- Hana: 20.
- Pixel: 95.

These values are preference signals, not literal percentages of sentences containing profanity.

Use qualitative guidance in the prompt composer.

### Agent differences

**Aki**
Playfully confident, occasional sharp swearing when something breaks, clever technical jokes.

**Hana**
Mostly composed. Profanity is rare and effective because it contrasts with her normal delivery.

**Pixel**
Highly expressive, sarcastic, sometimes filthy-mouthed, with outrageous analogies and gross jokes where context permits.

## 4.4 Behavioral requirements

- User-selectable intensity.
- Persistent preferences.
- Per-agent overrides.
- Clear defaults.
- Optional Clean Mode.
- Appropriate adjustment for serious contexts.
- Preview example dialogue.
- Easy resetting of settings.
- No unnecessary hard-coded censorship of ordinary swear words.

If the application's AI provider imposes content limits, comply with them and communicate limitations accurately.

## 4.5 Implementation requirements

Inspect existing prompt assembly.

Create or extend a centralized personality and language policy composer.

Configuration must be injected into the correct agent prompt context.

The system should not depend solely on text replacement after generation.

Avoid censoring technical content, code, citations, or user-owned documents unintentionally.

Distinguish agent-generated conversational text from user content and retrieved source material.

## 4.6 Acceptance tests

Verify that:
1. Clean Mode reduces unnecessary swearing.
2. Casual Mode allows occasional profanity.
3. Unfiltered Mode permits stronger language.
4. Pixel is substantially more vulgar than Hana at suggested defaults.
5. Agents remain technically competent.
6. Settings persist after restart.
7. Switching settings affects subsequent replies.
8. User-provided text is not unexpectedly modified.
9. Serious or sensitive conversations remain appropriately handled.
10. Permission and security policies cannot be overridden by language settings.

---

# 5. AGENT ARCHITECTURE

## 5.1 Three visible agents, expandable internal specialists

Keep only Aki, Hana, and Pixel as the default named conversational agents.

Do not create numerous additional character-driven assistants without a clear product requirement.

Instead, implement internal specialist capabilities.

Possible specialists:
- Coding.
- Research.
- QA and Testing.
- Documentation.
- Game Systems.
- UI and UX.
- Art and Animation.
- Visualization.
- Performance Analysis.
- Security Review.

These may be separate prompts, model invocations, tools, or execution workers depending on the architecture.

A specialist is not required to have its own avatar or independent chat.

## 5.2 Invocation policy

Specialists should only be invoked when the task benefits from them.

Avoid automatic multi-agent debates for trivial requests.

Do not invoke additional models merely to simulate collaboration.

## 5.3 Studio Roundtable

Provide an optional collaboration mode where the three main agents can assess the same proposal.

Agents should contribute from different responsibilities.

For substantial reviews, consider independent initial assessments before synthesizing them.

Disagreement should be genuine and useful rather than performative.

## 5.4 Summon Agent

From any relevant context, allow the user to summon another primary agent.

Examples:
- Discuss with Pixel.
- Plan with Hana.
- Implement with Aki.

Preserve relevant context during handoffs.

---

# 6. PROJECT-CENTRIC STUDIO ENGINE

## 6.1 Fundamental architecture

The project, not the chat, is the main unit of work.

Each project has a shared knowledge space containing:

- Design documents.
- Ideas.
- Milestones.
- Tasks.
- Decisions.
- Research.
- Source files.
- Assets.
- Implementation records.
- Tests.
- Known issues.
- Execution history.

Aki, Hana, and Pixel retrieve the context relevant to their task.

All access must respect permissions.

## 6.2 Shared Studio Engine

Implement reusable infrastructure for:

1. Agent orchestration.
2. Project knowledge.
3. Task and event management.
4. Research services.
5. Permissions.
6. Execution history.
7. Verification.
8. Visualization rendering.
9. Model usage and cost tracking.
10. Integration connectors.

Avoid duplicating these capabilities independently inside each agent.

## 6.3 Data contracts

Define explicit, validated schemas for:

### Agent
Identity, instructions, tools, permissions, available models.

### Task
ID, project, owner, status, dependencies, inputs, outputs, verification, timestamps.

### Handoff
Source, destination, original request, decisions, references, constraints, approval.

### Research
Question, source, URL, retrieved date, findings, limitations, applicability.

### Feature
Name, specification, associated tasks, implementation references, test evidence, visualization, validation state.

### Studio Event
Event ID, type, source, project, timestamp, payload, related task or feature.

Use stable IDs.

## 6.4 Event-driven behavior

Important events may include:

- `idea.created`
- `plan.updated`
- `plan.approved`
- `handoff.created`
- `task.queued`
- `task.started`
- `task.failed`
- `task.completed`
- `build.failed`
- `feature.changed`
- `feature.verified`
- `research.completed`

Event types are suggestions; adapt naming to the existing architecture.

Use real events to drive activity views and UI animations.

Do not fabricate activity to make the interface feel alive.

---

# 7. DEVELOPMENT WORKFLOW

## 7.1 Main flow

Idea → Exploration → Draft Plan → Approval → Execution → Verification → Documentation → Completion.

Allow users to enter at any stage.

## 7.2 Agent handoffs

Persist:

- Original user intent.
- Project context.
- Approved decisions.
- Constraints.
- Relevant documents.
- Supporting sources.
- Unresolved questions.
- Required output.
- Approval status.

Do not rely on a short model-generated summary as the only record of a handoff.

## 7.3 Feature state

Distinguish:

- Proposed.
- Approved.
- In development.
- Implemented.
- Tested.
- Verified.
- Needs revalidation.
- Deprecated.

Implementation does not automatically mean verification.

---

# 8. INTERNET RESEARCH AND DESIGN INTELLIGENCE

## 8.1 Research goals

Agents must be able to investigate external information relevant to game development.

Research areas include:

- Game-design principles.
- Comparable games.
- Engine APIs.
- Animation techniques.
- Programming patterns.
- Art workflows.
- Accessibility.
- Player sentiment.
- Developer postmortems.
- Technical tutorials.
- Performance optimization.
- Tooling and libraries.

## 8.2 Source hierarchy

Prefer:
1. Official documentation and primary sources.
2. Original developer talks and postmortems.
3. Credible technical publications.
4. Specialist discussions.
5. Community feedback and anecdotes.

Community consensus is not proof.

## 8.3 Research outputs

Record findings, sources, relevant dates, uncertainties, applicability, and recommendations.

Do not fabricate citations or pretend to have browsed when browsing was unavailable.

## 8.4 Research memory

Allow findings to be reused across agents and linked to relevant projects.

Keep documented facts separate from creative suggestions.

Warn when source information may be outdated.

## 8.5 Anti-slop rules

Agents must:
- Avoid generic recommendations.
- Explain gameplay value.
- Consider existing systems.
- Identify trade-offs.
- Prefer testable designs.
- Challenge weak ideas.
- Avoid copying distinctive work from existing games.
- Respect scope and hardware constraints without automatically rejecting ambitious ideas.
- Admit uncertainty.
- Never claim to have tested untested implementations.

---

# 9. MIDNIGHT SKETCHBOOK — COMPLETE VISUAL DIRECTION

## 9.1 Aesthetic

The visual identity is a dark, interactive developer's notebook.

Use:
- Charcoal and graphite.
- Dark notebook pages.
- Warm ivory ink.
- Subtle paper grain.
- Muted pencil markings.
- Handwritten headings.
- Sketches.
- Rough circles.
- Doodles.
- Hand-drawn connections.
- Small sticky notes.
- Crossed-out ideas.
- Ink stamps.

Avoid:
- Bright white paper by default.
- Excessive glassmorphism.
- Distracting neon.
- Corporate SaaS styling.
- Cluttered backgrounds.
- Constant meaningless animation.

## 9.2 Suggested colors

Initial prototypes may use:

- Background: `#17191D`
- Surface: `#212328`
- Raised surface: `#2B2D33`
- Primary text: `#E7E1D4`
- Secondary text: `#A9A6A0`
- Border: `#3B3D43`
- Ink accent: `#D4B98E`

Agent accents:
- Aki: muted lavender.
- Hana: warm terracotta.
- Pixel: dusty pink or purple.

Validate contrast and accessibility.

## 9.3 Typography

Handwritten fonts:
- Titles.
- Short labels.
- Margin notes.
- Personality accents.

Readable sans-serif:
- Technical explanations.
- Long-form chat.
- Documentation.
- Settings.
- Tables.

Monospace:
- Code.
- Logs.
- Commands.
- Paths.

Investigate Caveat or a comparable appropriately licensed font.

## 9.4 Hand-drawn navigation

This is a mandatory identity feature.

Selecting a tab must cause an imperfect circle or ellipse to draw around the label.

Do not primarily indicate selection by changing the entire tab background.

Requirements:
- Real stroke-drawing animation.
- Organic imperfect path.
- Persistent active-state circle.
- Clean transition between selections.
- Immediate navigation.
- No input blocking.
- Keyboard focus visibility.
- Reduced-motion alternative.

Target roughly 200–350 ms initially, then adjust based on usability.

## 9.5 Interaction language

- Tab selection: drawn circle.
- Hover: pencil underline.
- Completed milestone: drawn checkmark.
- Rejected idea: crossed-out strokes.
- Approved plan: small ink stamp.
- Agent handoff: animated sketch arrow.
- New note: handwritten reveal.
- Warning: margin exclamation mark.
- Dependency: hand-drawn connector.

Effects must reflect meaningful state.

## 9.6 Notebook Mode and Focus Mode

Notebook Mode:
Expressive visuals and animations.

Focus Mode:
Reduced decoration, fewer effects, maximum technical readability.

Both modes should use the same underlying component system.

Support system reduced-motion preferences.

---

# 10. INTERACTIVE WORKSPACES

## 10.1 Living Studio Dashboard

Show:
- Projects.
- Recent changes.
- Ideas.
- Milestones.
- Active work.
- Approval requests.
- Research.
- Recent results.
- Relevant agent activity.

## 10.2 Aki Command Center

Show:
- Task queue.
- Running tasks.
- Model selection.
- Delegated agents.
- Tool execution.
- Dependencies.
- Logs.
- Errors.
- Verification.
- Model costs.
- Approvals.

Provide list and visual workflow views where useful.

## 10.3 Hana Notebook

Provide:
- Idea cards.
- Editable milestones.
- Interactive checkboxes.
- Dependency relationships.
- Planning timelines.
- Design approvals.
- Research references.
- Feature links.
- Visual explanations.

## 10.4 Pixel Scrapbook

Provide:
- Casual chat.
- Deep Dive mode.
- Inspiration Trails.
- Saved ideas.
- Relevant references.
- Send-to-Hana.
- Organic spontaneous suggestions.

## 10.5 Context Menu

On relevant objects, provide actions such as:
- Discuss with Pixel.
- Plan with Hana.
- Send to Aki.
- Explain visually.
- Inspect implementation.
- Find related research.
- View decision history.

---

# 11. HANA'S FEATURE ATLAS AND SANDBOX

## 11.1 Feature Atlas

Create a visual, explorable representation of project features.

Each feature may link to:
- Design specification.
- Milestones.
- Source files.
- Assets.
- Dependencies.
- Tests.
- Known bugs.
- Research.
- Current status.
- Interactive explanation.

If linked implementation changes, mark the feature for revalidation when appropriate.

## 11.2 Three Sandbox modes

### Concept Lab
Interactive demonstrations of proposed features.

### Implementation Explorer
Explanations based on actual source files, architecture, and inspected project state.

### Experiment Bench
Test parameter choices and compare measured or simulated results.

Clearly indicate whether values are simulated, observed, or verified.

## 11.3 Visualization component registry

Implement reusable types such as:

- Flow diagrams.
- State machines.
- Dependency graphs.
- Timelines.
- Parameter simulations.
- Probability visualizations.
- Step-by-step walkthroughs.
- Comparison views.
- Performance charts.
- Feature inspectors.

AI agents should supply structured specifications to approved renderer components.

Do not give arbitrary generated UI code unrestricted access to the desktop application.

## 11.4 Feature demonstrations

Hana should explain:
1. What a feature does.
2. Why it exists.
3. How it works.
4. How it interacts with other systems.
5. What was actually implemented.
6. What can be adjusted.
7. What tests exist.
8. What remains incomplete.

Link to evidence wherever possible.

---

# 12. PROJECT AWARENESS AND DEVELOPER INTEGRATIONS

## 12.1 Project Awareness Engine

Aki should be able to inspect authorized project structures.

Read-only capabilities first:
- Directories.
- Scripts.
- Assets.
- Configuration.
- Dependencies.
- Version control.
- Build errors.
- Tests.
- Relevant documentation.

Exclude secrets and irrelevant sensitive data.

## 12.2 Unity integration

Investigate a Unity Editor companion extension.

Potential features:
- Inspect selected GameObjects.
- Retrieve component information.
- Inspect the hierarchy.
- Read Console errors.
- Link relevant scripts.
- Identify assets.
- Collect test results.
- Run approved editor actions.

Provide an "Ask Aki" workflow from selected Unity context.

## 12.3 Blender integration

Investigate an add-on supporting:
- Selected objects.
- Meshes.
- Modifiers.
- Armatures.
- Materials.
- Actions.
- Animation data.
- Scene structure.

Prefer read-only inspection initially.

## 12.4 VS Code integration

Potential features:
- Send selected code.
- Inspect diagnostics.
- Open references.
- Review proposed patches.
- Navigate between editor and studio.

## 12.5 Git and GitHub

Support:
- Repository history.
- Branch awareness.
- Working-tree status.
- Changes and diffs.
- Checkpoints.
- Pull requests where available.
- Safe rollback.
- Isolated task workspaces.

Do not overwrite uncommitted user work.

## 12.6 Local execution

Allow authorized commands for:
- Builds.
- Tests.
- Linters.
- Diagnostics.
- Project-specific tooling.

Apply clear permission policies.

Keep destructive operations approval-gated.

---

# 13. QUALITY-OF-LIFE FEATURES

Implement or plan:

### Global command palette
A configurable Windows shortcut for quick access to agents and project actions.

### Screenshot to agent
Capture an authorized window or region, annotate it, and submit it with context.

### Clipboard actions
Opt-in quick submission of code or errors.

### Compact floating window
Always-on-top companion while working in Unity, Blender, or another editor.

### Universal search
Search project knowledge, tasks, files, research, and decisions.

### Actionable notifications
Approvals, task results, failures, and important updates.

### Voice brainstorming
Optional speech interaction with agents.

### Developer focus mode
Minimize visual decoration during technical work.

All capture, microphone, and clipboard features must require appropriate permission.

---

# 14. PROJECT MEMORY AND DESIGN HISTORY

## 14.1 Living GDD

Maintain versioned project design documentation.

Link approved requirements to:
- Ideas.
- Milestones.
- Research.
- Code.
- Tests.
- Decisions.

## 14.2 Decision log

Preserve:
- Accepted proposals.
- Rejected proposals.
- Reasons.
- Alternatives.
- Dependencies.
- Later revisions.

## 14.3 Knowledge graph

Create visual relationships among:
- Mechanics.
- Code.
- Assets.
- Plans.
- Research.
- Dependencies.
- Feature explanations.

Use the existing data architecture when possible.

Do not introduce a graph database without demonstrating that it is necessary.

---

# 15. EXECUTION SAFETY AND VERIFICATION

## 15.1 Before making changes

- Check repository status.
- Identify relevant files.
- Preserve existing work.
- Establish recoverable checkpoints.
- Obtain required permissions.
- Define acceptance criteria.

## 15.2 During execution

- Track task status.
- Record tool operations.
- Respect file permissions.
- Detect conflicts.
- Avoid simultaneous writes to shared files.
- Allow cancellation where supported.

## 15.3 After execution

- Inspect changed files.
- Run available tests.
- Check compilation.
- Report failures.
- Compare against acceptance criteria.
- Request manual review where necessary.
- Update status honestly.

Never mark work verified solely because a model reports completion.

## 15.4 Security requirements

- Least-privilege permissions.
- Secret-safe logging.
- Sandboxed untrusted code.
- Restricted external access.
- Protection against prompt injection.
- Safe execution boundaries.
- Explicit destructive-action approval.
- Auditable operations.

## 15.5 Long-running tasks

If persistent execution is supported, use durable jobs and workers.

Document what occurs when:
- The UI closes.
- The PC sleeps.
- The PC shuts down.
- Network access fails.
- An AI provider times out.

Do not claim a task continues without an available execution environment.

---

# 16. MOBILE COMPANION

The main application remains Windows-first.

Explore a future Android/iOS companion for:
- Pixel chat.
- Hana planning.
- Idea capture.
- Milestone review.
- Aki status.
- Approvals.
- Research.
- Notifications.

Investigate framework compatibility and shared backend requirements.

Do not assume the current desktop application can simply be exported to mobile.

Maintain a single shared project data model wherever practical.

---

# 17. FIGMA, LOVABLE, AND CODEX RESPONSIBILITIES

## Figma

Use for:
- Midnight Sketchbook design.
- Component libraries.
- Visual tokens.
- Interactive prototypes.
- Agent identities.
- Motion guidelines.
- Dashboard layouts.
- Sandbox layouts.
- Milestone interactions.

## Lovable

Use for compatible UI prototyping:
- Interactive components.
- Dashboards.
- Visual planners.
- Sandbox controls.
- Agent interactions.

Verify compatibility with the current Windows framework.

## Codex

Own:
- Repository inspection.
- Architecture integration.
- Production implementation.
- Tests.
- Migration planning.
- Security.
- Performance.
- Integration.
- Verification.
- Development documentation.

Generated prototype interfaces must be integrated rather than remaining disconnected demonstrations.

---

# 18. DEVELOPMENT ROADMAP — EXECUTABLE TASK PLAN

Each phase must produce working, reviewable results.

Do not attempt to complete every phase in a single code-generation operation.

## PHASE 0 — REPOSITORY AUDIT

- [ ] Inspect the repository.
- [ ] Identify frontend and backend technologies.
- [ ] Locate Aki.
- [ ] Locate Hana.
- [ ] Inspect prompts and agent configuration.
- [ ] Inspect model routing.
- [ ] Inspect existing task handoffs.
- [ ] Inspect milestone storage.
- [ ] Inspect settings persistence.
- [ ] Identify existing tests.
- [ ] Document risks.
- [ ] Produce an implementation inventory.

**Done when:** The existing architecture is documented and the next changes can be made without guessing.

## PHASE 1 — PROFANITY AND PERSONALITY SETTINGS

**Immediate implementation priority.**

- [ ] Create a Studio Language settings section.
- [ ] Add Clean, Casual, and Unfiltered modes.
- [ ] Add agent-specific intensity controls.
- [ ] Set sensible Aki defaults.
- [ ] Set restrained Hana defaults.
- [ ] Prepare highly expressive Pixel defaults.
- [ ] Integrate settings with agent prompt composition.
- [ ] Persist settings.
- [ ] Add sample response previews.
- [ ] Test changes across new conversations.
- [ ] Verify that ordinary user-provided content remains unchanged.
- [ ] Ensure language preferences do not bypass security or content restrictions.

**Done when:** Language settings visibly and consistently affect agent conversational tone.

## PHASE 2 — MIDNIGHT SKETCHBOOK DESIGN SYSTEM

- [ ] Create Figma visual direction.
- [ ] Define dark color tokens.
- [ ] Define typography.
- [ ] Define spacing and component patterns.
- [ ] Prototype hand-drawn navigation.
- [ ] Implement animated selected-tab circles.
- [ ] Add pencil underline interaction.
- [ ] Implement hand-drawn checkboxes.
- [ ] Implement ink stamps and status annotations.
- [ ] Add reduced-motion support.
- [ ] Add Focus Mode.
- [ ] Test performance and readability.
- [ ] Validate keyboard navigation.
- [ ] Integrate the new components incrementally.

**Done when:** The selected screens have a coherent dark notebook identity and remain fully functional.

## PHASE 3 — UNIFIED STUDIO ENGINE

- [ ] Design or adapt shared project context.
- [ ] Define task contracts.
- [ ] Define handoff contracts.
- [ ] Define agent capability contracts.
- [ ] Implement event definitions.
- [ ] Add reliable execution state.
- [ ] Add audit logging.
- [ ] Connect existing Aki behavior.
- [ ] Connect existing Hana behavior.
- [ ] Validate compatibility.
- [ ] Add relevant automated tests.

**Done when:** Agents share consistent project context and structured workflows.

## PHASE 4 — PIXEL

- [ ] Implement Pixel's system instructions.
- [ ] Add Pixel's personality configuration.
- [ ] Add Chill Chat.
- [ ] Add Deep Dive.
- [ ] Support relevant project context.
- [ ] Connect authorized research.
- [ ] Add idea-saving.
- [ ] Add Send to Hana.
- [ ] Implement contextually appropriate spontaneous suggestions.
- [ ] Test creativity, humor, criticism, and factual reliability.
- [ ] Avoid repetitive memes and forced swearing.

**Done when:** Pixel is useful for genuine brainstorming and can transfer ideas into the existing planning workflow.

## PHASE 5 — VISUAL AGENT HANDOFFS

- [ ] Build agent activity components.
- [ ] Add contextual handoff controls.
- [ ] Implement Summon Agent.
- [ ] Add visual execution states.
- [ ] Animate handoffs using real task events.
- [ ] Build an initial Aki workflow view.
- [ ] Build or adapt Hana's milestone graph.
- [ ] Add approval controls.
- [ ] Add error and blocked-task states.

**Done when:** The user can understand and control agent collaboration visually.

## PHASE 6 — RESEARCH ENGINE

- [ ] Define research tools.
- [ ] Add source metadata.
- [ ] Save citations and references.
- [ ] Separate claims from creative recommendations.
- [ ] Add reusable research notes.
- [ ] Add relevance ranking.
- [ ] Add project links.
- [ ] Add stale-information warnings.
- [ ] Test source reliability and citation accuracy.

**Done when:** Agents can ground recommendations in actual research without fabricating evidence.

## PHASE 7 — FEATURE ATLAS AND HANA'S SANDBOX

- [ ] Define feature records.
- [ ] Link features to milestones.
- [ ] Link relevant implementation files.
- [ ] Create visualization schemas.
- [ ] Create a flowchart component.
- [ ] Create an interactive parameter simulator.
- [ ] Create a step-by-step walkthrough.
- [ ] Add Concept Lab.
- [ ] Add Implementation Explorer.
- [ ] Add Experiment Bench foundations.
- [ ] Clearly label simulations.
- [ ] Add source and test references.
- [ ] Add revalidation status.
- [ ] Test interaction correctness.

**Done when:** Hana can explain selected features visually without confusing a simulation with verified implementation.

## PHASE 8 — PROJECT AWARENESS

- [ ] Implement permission-scoped project inspection.
- [ ] Read project structure.
- [ ] Identify relevant scripts.
- [ ] Index authorized documentation.
- [ ] Integrate Git status.
- [ ] Retrieve implementation evidence.
- [ ] Add universal search.
- [ ] Connect project inspection to Aki.
- [ ] Connect implementation metadata to Hana.
- [ ] Test stale and missing references.

**Done when:** The agents can answer project-specific questions using real artifacts.

## PHASE 9 — DEVELOPER INTEGRATIONS

- [ ] Investigate Unity Editor integration.
- [ ] Prototype selected-GameObject context transfer.
- [ ] Add Unity Console diagnostics where available.
- [ ] Investigate VS Code integration.
- [ ] Add safe patch reviews.
- [ ] Add Git checkpoints and rollback.
- [ ] Investigate Blender integration.
- [ ] Add screenshot-to-agent.
- [ ] Add authorized test execution.
- [ ] Evaluate integration performance and safety.

**Done when:** At least one real game-engine workflow functions reliably end-to-end, followed by expansion to other integrations.

## PHASE 10 — ADVANCED COLLABORATION

- [ ] Add Studio Roundtable.
- [ ] Add independent specialist reviews.
- [ ] Improve model-routing evaluation.
- [ ] Add detailed cost tracking.
- [ ] Add isolated parallel workspaces.
- [ ] Add development timeline.
- [ ] Add interactive knowledge graph.
- [ ] Add reusable skills library.
- [ ] Add project health checks.

**Done when:** Advanced collaboration adds measurable utility without unnecessary repeated model calls.

## PHASE 11 — EASE OF ACCESS

- [ ] Global Windows command palette.
- [ ] Configurable keyboard shortcuts.
- [ ] Compact floating chat.
- [ ] Clipboard actions.
- [ ] Actionable notifications.
- [ ] Voice brainstorming investigation.
- [ ] Quick context menu actions.
- [ ] Accessibility validation.
- [ ] Resource-use profiling.

**Done when:** Common development actions are accessible without repeatedly opening large workspaces.

## PHASE 12 — MOBILE COMPANION

- [ ] Audit shared-services requirements.
- [ ] Select mobile architecture.
- [ ] Prototype Pixel chat.
- [ ] Add Hana milestone viewing.
- [ ] Add idea capture.
- [ ] Add Aki status and approvals.
- [ ] Implement secure synchronization.
- [ ] Define offline behavior.
- [ ] Validate task-state accuracy when the desktop is unavailable.

**Done when:** The mobile companion provides meaningful access without duplicating desktop-only functionality unnecessarily.

---

# 19. QUALITY ASSURANCE

For every milestone:

- Inspect implementation changes.
- Verify integration.
- Run available tests.
- Check regressions.
- Test error states.
- Verify data persistence.
- Inspect resource usage where relevant.
- Record unsupported assumptions.
- Document incomplete work.

Maintain a practical regression suite covering:

1. Hana creates an idea.
2. Hana produces interactive milestones.
3. User approves a plan.
4. Hana hands the plan to Aki.
5. Aki selects tools or models.
6. Aki carries out an authorized task.
7. Execution evidence is recorded.
8. The user reviews the outcome.
9. Feature documentation is updated appropriately.
10. Project state persists after restart.

Add Pixel's idea-to-Hana workflow once Pixel is implemented.

---

# 20. STATUS REPORTING

At the end of each implementation milestone, report:

- Completed work.
- Files changed.
- Components added.
- Tests executed.
- Test results.
- Risks.
- Known limitations.
- Features not yet implemented.
- Recommended next development step.

Never present a mocked interface as a completed integration.

Never claim successful tests without actually running them.

---

# 21. FINAL PRODUCT PRINCIPLES

The studio must remain:

**Creative:** Capable of generating genuinely interesting ideas.

**Practical:** Useful for real game development.

**Project-aware:** Grounded in existing work.

**Expressive:** Characters have meaningful, distinct personalities.

**Research-driven:** External claims can be traced to sources.

**Safe:** Tools cannot silently damage projects.

**Verifiable:** Implementation success requires evidence.

**Interactive:** Complex systems can be explored visually.

**Distinctive:** The Midnight Sketchbook identity is coherent across the application.

**Enjoyable:** Users should want to open the application.

Humor, profanity, drawings, animation, and personalities are valuable when they improve the experience.

They must not obscure work, waste resources, or undermine reliability.

---

# 22. IMMEDIATE EXECUTION DIRECTIVE

Begin with PHASE 0.

Inspect the existing Windows application and create an accurate architecture and implementation inventory.

Then begin PHASE 1: Studio Language and Profanity Controls.

After that, work on PHASE 2: Midnight Sketchbook visual foundation.

Do not attempt the entire roadmap in one pass.

Keep the full roadmap available as persistent project context.

Use Figma and Lovable where compatible with the project.

When implementation is complete for a milestone, report actual results, tests, and any blockers.

The owner has approved the overall product direction but has not granted blanket approval for destructive changes, unrelated architectural rewrites, or uncontrolled external service costs.

**Build the real studio—not a mockup of what the studio might eventually become.**