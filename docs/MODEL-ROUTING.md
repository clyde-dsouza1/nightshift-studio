# Discovered model routing

`desktop/routing.cjs` is a local registry/router; it never calls a provider. It stores `model-registry.json` in the studio data directory using a flushed temporary file and atomic rename. A failed write preserves the last in-memory and on-disk state. A damaged registry is reported rather than silently replaced.

## Integration contract

- `new Router(dataDir, { now?, maxCatalogAgeMs? })`: defaults to a 24-hour catalog freshness window.
- `observeCatalog(provider, discoveredModels)`: accepts only actual returned model IDs (up to 500). Refresh replaces the available catalog for that provider. Supported provider names are `codex`, `openai`, `anthropic`.
- `choose({ provider, settings, complexity, requiresTools, excludeModels, taskId })`: returns a routing decision; does not reserve or start inference. `complexity` is `light`, `intermediate` or `high`.
- `reserve({ provider, model, taskId, maxCallsPerTask })`: call immediately before dispatching an actual inference attempt. The default cap is five, configurable from one to eight. The first/lower cap wins; a later call cannot raise an existing task's budget. Retries count. Do not call reserve just to display a proposed route.
- `escalate({ provider, settings, fromModel, taskId, validationFailed, requiresTools })`: permits one explicit validation-triggered selection of a distinct discovered primary/default model per task. This selects only; reserve still applies. It rejects tool work rather than silently repeating possible side effects. It does not claim the primary is objectively stronger.
- `recordOutcome({ provider, model, status, durationMs, usage, taskId, errorClass })`: record actual completed, failed or interrupted calls, including actual token usage when returned. Store only a short classification in errorClass, never raw errors, prompts or credentials.
- `summary()`: detached catalog, performance and task-budget records for inspection.

Missing/stale catalogs and unavailable explicitly selected models require refresh or an explicit selection change. No invented model identifier is used as a fallback. Catalog visibility means discovery, not that inference, billing, context length or tools are available to this account. Successful inference is reported separately as historical access evidence.

## Conservative selection

Without automatic routing, the selected primary model is preserved. With automatic routing, only light text tasks may use the selected fast model, or an actually discovered ID containing the Luna/Terra tier token. A tier-name choice is explicitly labelled a heuristic; it does not verify relative cost, latency or reasoning. Intermediate, high-complexity and tool requests retain the primary/default. Tools explicitly marked unsupported are rejected; unknown tool support is disclosed, not fabricated.

Primary fallback order is the discovered default, first discovered non-Luna/Terra model, then first actual catalog entry. The router does not guess model families or API IDs. Exclusions cannot silently replace an unavailable explicit choice.

## Metadata and cost

Known metadata fields accepted from real provider/catalog normalization: `capabilities.{tools,reasoning,contextLimit,maxOutputTokens}`, `supportsTools`, `contextLimit/contextWindow/context_window`, `supportedReasoningEfforts`, `rateLimits.{requestsPerMinute,tokensPerMinute}`. Unknown values remain null. Model display names and default markers are retained.

Pricing is only accepted when supplied as `pricing.{inputPerMillion,outputPerMillion,currency,source?,cachedInputPerMillion?}`. No price table is bundled or inferred from names. Actual token use plus known rates produces a cost; absent prices/use, or unknown cached-token rates, yields null. This is token pricing arithmetic, not an invoice or a claim about ChatGPT plan credits. Dispatch and spending approval remain the host's responsibility.

Performance tracks attempt counts, success/failure/interruption counts, observed average duration, outcome-derived reliability and the last 30 outcomes per model. Results are local observations, not provider capability certification. The router never silently retries, executes tools or changes character identity.

Offline tests cover exact IDs, absent/stale models, explicit choices, conservative routing, unknown fields/prices, evidence, persistence, per-task caps, once-only escalation, corrupt state and atomic-write failure. They make no network or model calls.
