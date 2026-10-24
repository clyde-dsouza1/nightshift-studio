// Parses account/rateLimits/read, not model inference or estimated token balances.
const finite=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
function windowLabel(kind,minutes){if(minutes===10080)return 'Weekly window';if(minutes!==null&&minutes>0){if(minutes%1440===0)return `${minutes/1440}-day window`;if(minutes%60===0)return `${minutes/60}-hour window`;return `${minutes}-minute window`;}return kind==='primary'?'Primary window':'Secondary window';}
function usageSnapshot(raw){
 const map=raw?.rateLimitsByLimitId;
 const buckets=map&&typeof map==='object'&&!Array.isArray(map)?Object.values(map).filter(v=>v&&typeof v==='object'):[];
 const selected=(map&&typeof map==='object'&&!Array.isArray(map)?map.codex:null)||buckets.find(v=>v.limitId==='codex')||buckets[0]||raw?.rateLimits;
 const windows=[];
 for(const kind of ['primary','secondary']){
  const w=selected?.[kind];if(!w||typeof w!=='object'||Array.isArray(w))continue;
  const used=finite(w.usedPercent),duration=finite(w.windowDurationMins),reset=finite(w.resetsAt);
  const durationMins=duration!==null&&duration>0?duration:null;
  windows.push({label:windowLabel(kind,durationMins),remainingPercent:used===null?null:Math.max(0,Math.min(100,100-used)),resetAt:reset!==null&&reset>0?reset:null,durationMins});
 }
 return {windows,observedAt:Date.now()};
}
module.exports={usageSnapshot};
