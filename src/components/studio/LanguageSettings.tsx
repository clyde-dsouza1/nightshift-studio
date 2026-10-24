import identities from "../../../desktop/identities.json";

export function LanguageSettings() {
 return <section className="settings-card space-y-4" aria-label="Studio voices">
  <div className="section-heading"><h3>Studio voices</h3><p>Four distinct heads. The same people across models and tasks.</p></div>
  <p className="text-sm text-muted-foreground">Their voices stay present during explanations, research and critique. No personality modes or intensity controls are needed. Tell them naturally when a particular audience or document needs a different tone.</p>
  <details className="advanced-settings"><summary>Meet the department heads</summary><dl className="mt-4 space-y-4">
   {Object.values(identities.agents).map(agent=><div key={agent.name}><dt className="text-sm font-bold">{agent.name} · {agent.role}</dt><dd className="mt-1 text-sm text-muted-foreground">{agent.identity}</dd></div>)}
  </dl></details>
  <p className="text-xs text-muted-foreground">Voice never changes permissions or factual standards. Earlier language preferences remain in saved data for compatibility, but no longer control personalities.</p>
 </section>;
}
