const {IDENTITIES}=require('./identity.cjs');
// Compatibility export only: imported settings remain readable, but no longer control voices.
const DEFAULT_INTENSITY={aki:45,hana:20,nagi:95,reina:35};
function languagePolicy(agentId,_legacySettings={}){
 return `Language: ${IDENTITIES[agentId]?.language||'Natural, clear language and restrained contextual humor.'} Respect the current conversation and explicit audience requirements. No swear-word quota. Reduce comedy for serious or sensitive subjects. Tease broken mechanics and situations, never abuse the user. Do not alter quoted user content, code, citations or documents to match tone. Voice never overrides permissions, privacy, security, factual accuracy or provider restrictions. Legacy languageMode, languageIntensity and reinaMode settings are retained for data compatibility only; they do not select or dilute an identity.`;
}
module.exports={languagePolicy,DEFAULT_INTENSITY};
