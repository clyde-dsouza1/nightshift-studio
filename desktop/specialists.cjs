// Capability contracts are operational roles, independent of the four display voices.
const HEADS=Object.freeze(['aki','hana','reina','nagi']);
const rows=[
 ['aki.architecture','aki','Software architecture',['app','web','game','automation'],['project-context','source-inspection'],['technical-proposal','acceptance-criteria']],
 ['aki.backend','aki','Backend engineering',['app','web','automation'],['project-context','source-inspection'],['implementation-plan','test-plan']],
 ['aki.desktop','aki','Windows desktop engineering',['app'],['project-context','source-inspection'],['implementation-plan','recovery-checks']],
 ['aki.engine','aki','Game engine engineering',['game'],['project-context','source-inspection'],['integration-plan','engine-validation-plan']],
 ['aki.mobile','aki','Mobile application engineering',['mobile'],['project-context','source-inspection'],['implementation-plan','device-validation-plan']],
 ['aki.hardware','aki','Electronics and automation review',['hardware','automation'],['project-context','shared-research'],['feasibility-review','safety-limitations']],
 ['aki.qa','aki','Automated QA and security review',['any'],['project-context','source-inspection'],['reproduction','test-plan','risk-review']],
 ['hana.requirements','hana','Requirements analysis',['any'],['project-context','shared-research'],['requirements','acceptance-criteria']],
 ['hana.research','hana','Research organization',['any'],['project-context','shared-research'],['source-led-findings','limitations']],
 ['hana.narrative','hana','Narrative and systems design',['game','writing'],['project-context','shared-research'],['design-proposal','continuity-notes']],
 ['reina.ui','reina','UI and interaction direction',['app','web','game'],['project-context','shared-research','source-inspection'],['visual-principles','artifact-critique']],
 ['reina.art','reina','Character and illustration research',['art','animation','game'],['project-context','shared-research'],['reference-analysis','production-brief']],
 ['reina.3d','reina','Blender and 3D production planning',['3d','animation','game'],['project-context','shared-research'],['pipeline-proposal','tool-validation-plan']],
 ['reina.audio','reina','Sound and music direction',['audio','animation','game'],['project-context','shared-research'],['audio-brief','listening-criteria']],
 ['nagi.friction','nagi','User friction and accessibility review',['any'],['project-context','source-inspection'],['experience-findings','reproduction']],
 ['nagi.playtest','nagi','Gameplay experience and balance review',['game'],['project-context','shared-research'],['experience-findings','playtest-criteria']],
 ['nagi.competitive','nagi','Competitive experience research',['any'],['project-context','shared-research'],['source-led-findings','experience-tradeoffs']],
];
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const SPECIALISTS=freeze(rows.map(([id,headId,title,projectTypes,tools,deliverables])=>({id,headId,title,projectTypes,tools,deliverables,depth:1,maxHelpers:0,maxAssignmentsPerTask:2,verification:'Host-observed evidence only; proposals and model claims remain unverified.',process:['Inspect permitted context','Inspect linked source or use retrieved research when needed','Compare approaches','Produce a bounded deliverable','Report checks and limitations to the department head']})));
function specialist(id){const item=SPECIALISTS.find(s=>s.id===id);if(!item)throw Error('Unknown department specialist.');return item;}
function selectSpecialists(headId,projectType='any'){if(!HEADS.includes(headId))throw Error('Unknown department head.');return SPECIALISTS.filter(s=>s.headId===headId&&(['any','general','mixed'].includes(projectType)||s.projectTypes.includes('any')||s.projectTypes.includes(projectType)));}
function validateAssignment(value){if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!['specialistId','headId','question','depth'].includes(k)))throw Error('Invalid specialist assignment.');const item=specialist(value.specialistId);if(item.headId!==value.headId||value.depth!==1||typeof value.question!=='string'||!value.question.trim()||value.question.length>4000)throw Error('Specialist assignments must have one department owner, a bounded question and depth one.');return item;}
function specialistContext(context){return {project:context.project,notes:context.notes,research:context.research,decisions:context.decisions};}
function specialistInstructions(id,extra=''){
 const contract=specialist(id);
 return `${require('./roles.cjs').CHARTER}\nYou are the focused ${contract.title} worker (${contract.id}), reporting to department head ${contract.headId}. You are a separate specialist request, not the head speaking to the owner. Use a precise professional working voice. Your only assignment is the supplied bounded task. Never delegate or start helpers. Tools declared in the role registry describe permitted host-supplied context, not tools you can execute. This increment is text-only: no file changes, commands, generated media, tests or external actions. Deliverables: ${JSON.stringify(contract.deliverables)}. Process: ${JSON.stringify(contract.process)}. Verification: ${contract.verification}\n${extra}`;
}
module.exports={HEADS,SPECIALISTS,specialist,selectSpecialists,validateAssignment,specialistContext,specialistInstructions};
