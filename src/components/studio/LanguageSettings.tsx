import { useState } from "react";
import { useStudio } from "@/lib/studio/store";

const cast = [{ id: "aki", name: "Aki", value: 45 }, { id: "hana", name: "Hana", value: 20 }, { id: "nagi", name: "Nagi", value: 95 }, {id:"reina",name:"Reina",value:35}];
const reinaExamples={clean:"The scene needs a focal point before another decorative layer.",casual:"Let the silhouettes breathe. More bloom cannot fix the damn composition.",unfiltered:"Those particles are doing a hell of a lot of work to hide an unclear silhouette."};
const examples = {
 clean: ["That broke spectacularly. Let's find the smallest fix.", "The plan needs one clear acceptance check.", "That cooldown spends more time playing the game than the player does."],
 casual: ["Well, that broke. Let's fix the damn thing.", "One clear acceptance check will save us a headache.", "That cooldown is a pain in the ass. Let's test a shorter one."],
 unfiltered: ["That bug is a clever little bastard. Let's pin down the trigger.", "The scope is getting messy. Let's untangle it before it bites us.", "That cooldown is bullshit. Let me actually play the damn game."],
};
export function LanguageSettings() {
 const { settings, actions } = useStudio();
 const [agentId, setAgentId] = useState("aki");
 const mode = settings.languageMode ?? "casual";
 const agent = cast.find(a => a.id === agentId)!;
 const intensity = settings.languageIntensity?.[agentId] ?? agent.value;
 return <section className="settings-card space-y-4">
  <div className="section-heading"><h3>Studio language</h3><p>Same crew, your kind of conversation.</p></div>
  <div className="flex flex-wrap gap-2" role="group" aria-label="Studio language mode">{(["clean", "casual", "unfiltered"] as const).map(value => <button key={value} className={`btn ${mode === value ? "btn-primary" : ""}`} aria-pressed={mode === value} onClick={() => actions.updateSettings({ languageMode: value })}>{value[0].toUpperCase() + value.slice(1)}</button>)}</div>
  <p className="text-xs text-muted-foreground">Changes apply to subsequent replies. Stronger language affects tone; permissions and privacy stay the same.</p>
  <details className="advanced-settings"><summary>Individual voices & examples</summary><div className="mt-4 space-y-4">
   <label className="block text-sm font-bold">Voice<select className="field mt-1.5" aria-label="Language agent" value={agentId} onChange={event => setAgentId(event.target.value)}>{cast.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
   <label className="block text-sm">Expression intensity <b>{intensity}</b><input className="mt-3 w-full" type="range" min="0" max="100" aria-label={`${agent.name} expression intensity`} value={intensity} disabled={mode === "clean"} onChange={event => actions.updateSettings({ languageIntensity: { ...settings.languageIntensity, [agentId]: Number(event.target.value) } })} /></label>
   {agentId==='reina'&&<label className="block text-sm font-bold">Reina’s manner<select className="field mt-1.5" aria-label="Reina personality mode" value={settings.reinaMode??'confident'} onChange={e=>actions.updateSettings({reinaMode:e.target.value as 'professional'|'confident'|'playful-authority'})}><option value="professional">Professional</option><option value="confident">Confident</option><option value="playful-authority">Playful Authority</option></select><span className="mt-2 block text-xs font-normal text-muted-foreground">Confident is the default. Playful Authority opts into affectionate teasing; you can switch back at any time. Skill and permissions stay the same.</span></label>}
   <p className="text-xs text-muted-foreground">A preference, not a swear-word quota. Clean mode takes priority. Serious conversations stay appropriate.</p>
   <div className="rounded-2xl border border-border p-4 text-sm"><b>{agent.name} · illustrative tone sample</b><p className="mt-2">{agentId==="reina"?reinaExamples[mode]:examples[mode][cast.indexOf(agent)]}</p><p className="mt-2 text-xs text-muted-foreground">Written example for this mode, not a generated reply or prediction of the slider.</p></div>
   <button className="btn btn-ghost" onClick={() => actions.updateSettings({ languageMode: "casual", languageIntensity: { aki: 45, hana: 20, nagi: 95, reina: 35 }, reinaMode: "confident" })}>Reset language defaults</button>
  </div></details>
 </section>;
}
