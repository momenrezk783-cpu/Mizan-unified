// Pure reference policy; authority MUST come from trusted authenticated server resolvers, never a request body.
function contract(){
 const version="mizan.capability.v1", validId=v=>typeof v==="string"&&/^[A-Za-z0-9_.:-]{1,128}$/.test(v), live=(x,n)=>Number.isSafeInteger(x)&&x>n, rev=x=>Number.isSafeInteger(x)&&x>0, equal=(a,b,ks)=>ks.every(k=>a[k]===b[k]);
 const manifests=Object.freeze(["text-stats","json-format"].map(toolId=>Object.freeze({capabilityId:"api-gate.native."+toolId,integrationId:"native",toolId,version:"1",kind:"tool",readOnly:true,connectionRequired:false})));
 function authorize(r,a,now){
  const deny=reason=>({allowed:false,reason});
  if(!r||!a||!Number.isSafeInteger(now))return deny("authority_missing");
  const {identity,mapping,grant,entitlement,reservation}=a;
  if(!identity||!mapping||!grant||!entitlement||!reservation)return deny("authority_missing");
  const ids=["tenantId","actorId","product","capabilityId","version"], scope=[...ids,"connectionId"];
  if(r.contract!==version||!["voice","os"].includes(r.product)||!ids.every(k=>validId(r[k]))||!validId(r.requestId)||r.connectionId!==null)return deny("invalid_request");
  const manifest=manifests.find(m=>m.capabilityId===r.capabilityId&&m.version===r.version);
  if(!manifest)return deny("capability_unavailable");
  if(identity.verified!==true||identity.audience!=="ai_hub"||identity.role!=="tenant_operator"||!live(identity.expiresAt,now)||!equal(identity,r,["tenantId","actorId","product"]))return deny("identity_invalid");
  if(mapping.active!==true||!validId(mapping.localTenantId)||!validId(mapping.localActorId)||!equal(mapping,r,["tenantId","actorId","product"]))return deny("mapping_invalid");
  if(grant.active!==true||!live(grant.expiresAt,now)||!equal(grant,r,scope)||!rev(grant.revision))return deny("grant_invalid");
  if(entitlement.active!==true||!live(entitlement.expiresAt,now)||!equal(entitlement,r,["tenantId","product","capabilityId"])||!rev(entitlement.revision)||entitlement.grantRevision!==grant.revision)return deny("entitlement_invalid");
  if(reservation.state!=="held"||!live(reservation.expiresAt,now)||!equal(reservation,r,[...scope,"requestId"])||reservation.entitlementRevision!==entitlement.revision||reservation.grantRevision!==grant.revision||!validId(reservation.id)||!rev(reservation.units))return deny("budget_unreserved");
  return {allowed:true,manifest,reservationId:reservation.id};
 }
 function receiptMatches(r,p){return !!r&&!!p&&p.contract===version&&validId(p.receiptId)&&["succeeded","failed","uncertain"].includes(p.status)&&equal(r,p,["tenantId","actorId","product","capabilityId","version","connectionId","requestId"])&&Number.isSafeInteger(p.finishedAt)&&p.finishedAt>0;}
 return {version,manifests,authorize,receiptMatches};
}
export const {version,manifests,authorize,receiptMatches}=contract();
