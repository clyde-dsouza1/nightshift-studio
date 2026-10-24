const {test}=require('node:test'),assert=require('node:assert/strict');
const {usageSnapshot}=require('../desktop/usage.cjs');
test('Codex bucket wins over legacy and unrelated quota buckets; used percent converts to remaining',()=>{
 const raw={rateLimits:{primary:{usedPercent:99}},rateLimitsByLimitId:{other:{primary:{usedPercent:80}},codex:{primary:{usedPercent:36,windowDurationMins:300,resetsAt:1792900000},secondary:{usedPercent:15,windowDurationMins:10080,resetsAt:1793000000}}}};
 const result=usageSnapshot(raw);assert.deepEqual(result.windows,[{label:'5-hour window',remainingPercent:64,resetAt:1792900000,durationMins:300},{label:'Weekly window',remainingPercent:85,resetAt:1793000000,durationMins:10080}]);assert.ok(Math.abs(result.observedAt-Date.now())<1000);assert.equal(result.tokensRemaining,undefined);assert.equal(result.cost,undefined);
});
test('null, absent and malformed values remain unavailable rather than zero',()=>{
 for(const raw of [null,undefined,{}, {rateLimits:null}, {rateLimitsByLimitId:[]},{rateLimitsByLimitId:{codex:null}}])assert.deepEqual(usageSnapshot(raw).windows,[]);
 const result=usageSnapshot({rateLimits:{primary:{usedPercent:null,resetsAt:null,windowDurationMins:null},secondary:{usedPercent:'30',resetsAt:'123',windowDurationMins:-2}}});
 assert.deepEqual(result.windows,[{label:'Primary window',remainingPercent:null,resetAt:null,durationMins:null},{label:'Secondary window',remainingPercent:null,resetAt:null,durationMins:null}]);
});
test('legacy compatibility, zero/full balances, clamping and keyed limit IDs',()=>{
 assert.equal(usageSnapshot({rateLimits:{primary:{usedPercent:0}}}).windows[0].remainingPercent,100);
 assert.equal(usageSnapshot({rateLimits:{primary:{usedPercent:100}}}).windows[0].remainingPercent,0);
 assert.equal(usageSnapshot({rateLimits:{primary:{usedPercent:-10}}}).windows[0].remainingPercent,100);
 assert.equal(usageSnapshot({rateLimits:{primary:{usedPercent:110}}}).windows[0].remainingPercent,0);
 assert.equal(usageSnapshot({rateLimitsByLimitId:{alias:{limitId:'codex',secondary:{usedPercent:25}}},rateLimits:{secondary:{usedPercent:90}}}).windows[0].remainingPercent,75);
 assert.equal(usageSnapshot({rateLimits:{primary:{usedPercent:Infinity,windowDurationMins:30}}}).windows[0].remainingPercent,null);
 assert.equal(usageSnapshot({rateLimits:{primary:{usedPercent:25,windowDurationMins:2880,resetsAt:0}}}).windows[0].label,'2-day window');
});
