const DEFAULT_INTENSITY={aki:45,hana:20,nagi:95,reina:35};
const MODES=['clean','casual','unfiltered'];
function languagePolicy(agentId,settings={}){
 const mode=MODES.includes(settings.languageMode)?settings.languageMode:'casual';
 const raw=settings.languageIntensity?.[agentId];
 const intensity=Number.isFinite(raw)?Math.max(0,Math.min(100,raw)):(DEFAULT_INTENSITY[agentId]??40);
 const strength=intensity===0?'Avoid profanity and crude jokes.':intensity<30?'Use rare, restrained profanity and understated humor.':intensity<70?'Allow occasional natural swearing and contextual humor.':'Use expressive strong everyday profanity, dry sarcasm and occasional crude non-explicit jokes where appropriate.';
 return `Studio language preference: ${mode}. ${mode==='clean'?'Avoid unnecessary profanity and crude jokes, regardless of individual intensity.':strength} ${mode==='casual'?'Keep swearing occasional even with an expressive personality.':''} ${mode==='unfiltered'?'Stronger language is welcome; never force profanity into every sentence.':''} Preserve this agent's distinct voice. Preference intensity is qualitative, never a quota. Reduce comedy and profanity for serious or sensitive subjects. Tease broken mechanics and situations, never abuse the user. Do not alter quoted user content, code, citations or documents to match tone. Language preferences never override permissions, privacy, security, factual accuracy or provider restrictions.`;
}
module.exports={languagePolicy,DEFAULT_INTENSITY};
