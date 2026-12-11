import assert from 'node:assert/strict';
import test from 'node:test';
import * as c from './shared-capability-v1.mjs';
function fixture(c){
 const r={contract:c.version,tenantId:"tenant-a",actorId:"actor-a",product:"voice",capabilityId:"api-gate.native.text-stats",version:"1",connectionId:null,requestId:"req-a"}, expiresAt=1100;
 const a={identity:{...r,verified:true,audience:"ai_hub",role:"tenant_operator",expiresAt},mapping:{...r,active:true,localTenantId:"local-a",localActorId:"owner-a"},grant:{...r,active:true,expiresAt,revision:2},entitlement:{...r,active:true,expiresAt,revision:3,grantRevision:2},reservation:{...r,state:"held",expiresAt,id:"reserve-a",units:1,entitlementRevision:3,grantRevision:2}};
 return {r,a,now:1000};
}
function checks(c,fixture,ok){
 const {r,a,now}=fixture(c);let n=0;const check=(x,m)=>{ok(x,m);n++};
 check(c.authorize(r,a,now).allowed,"matching authority");
 for(const [k,v] of Object.entries({tenantId:"tenant-b",actorId:"actor-b",product:"os",capabilityId:"api-gate.native.json-format",version:"2",connectionId:"foreign",requestId:"req-b"}))check(!c.authorize({...r,[k]:v},a,now).allowed,"forged "+k);
 for(const [k,v] of [["identity",{verified:false}],["identity",{audience:"voice"}],["identity",{role:"public_customer"}],["mapping",{active:false}],["grant",{active:false}],["grant",{expiresAt:now}],["entitlement",{revision:4}],["reservation",{state:"settled"}],["reservation",{units:0}],["reservation",{expiresAt:now}]])check(!c.authorize(r,{...a,[k]:{...a[k],...v}},now).allowed,"invalid "+k);
 check(!c.authorize(r,null,now).allowed,"missing authority");
 const p={...r,receiptId:"receipt-a",status:"succeeded",finishedAt:now};
 check(c.receiptMatches(r,p),"receipt correlation");
 for(const patch of [{tenantId:"tenant-b"},{requestId:"req-b"},{status:"started"}])check(!c.receiptMatches(r,{...p,...patch}),"receipt rejected");
 return n;
}
test('shared capability isolation',()=>{checks(c,fixture,assert.ok)});
