import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fixture,chatResolver,assertNoPersonalWrites,activeMembership,activeFlags} from "./helpers/organization-access-fixture.mjs";
const file=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const chat=file("app/api/chat/route.js");
const entitlement=file("lib/virtus-org-entitlement.mjs");
const workspace=file("app/organizations/workspace/page.js");
const employeeLearning=file("app/organizations/learning/page.js");
test("organizational Mentor entitlement does not mutate personal subscription",async()=>{
 assert.match(chat,/hasOrganizationMentorAccess\(/);
 assert.match(chat,/resolveConsumerAccess\(profile, organizationMentorActive\)/);
 assert.doesNotMatch(chat,/\.from\("profiles"\)\.update\(\{\s*plan:\s*"premium"/);
 const profile={plan:"life_coach",plan_status:"active"};
 for(const route of ["chat","conversations"]){
  const sponsored=fixture({profile});
  const result=await chatResolver(route,sponsored.context)(null);
  assert.equal(result.plan,"premium");assert.equal(result.planStatus,"active");
  assert.deepEqual(sponsored.profile,profile);
  assertNoPersonalWrites(sponsored);
  // Same paid personal plan must survive loss of sponsorship.
  const revoked=fixture({profile,allowed:false});
  const after=await chatResolver(route,revoked.context)(null);
  assert.equal(after.plan,"life_coach");assert.equal(after.planStatus,"active");
  assertNoPersonalWrites(revoked);
  for(const options of [{members:[]},{members:[{...activeMembership,status:"inactive"}]},{allowed:false},{flags:{...activeFlags,VIRTUS_ORG_MENTORSHIP_ENABLED:"false"}}]){
   const denied=fixture(options);const access=await chatResolver(route,denied.context)(null);
   assert.equal(access.plan,"free");assert.equal(access.planStatus,"active");assertNoPersonalWrites(denied);
  }
 }
});
test("organization verification requires current membership, requesting user, both flags and authorized RPC",async()=>{
 const yes=fixture();assert.equal(await yes.entitlement(),true);assert.deepEqual(yes.rpcs,[["virtus_organization_access","fixture-org"]]);
 for(const options of [{members:[]},{members:[{...activeMembership,status:"inactive"}]},{members:[{...activeMembership,user_id:"other-user"}]},{flags:{...activeFlags,VIRTUS_ORGANIZATIONS_ENABLED:"false"}},{flags:{...activeFlags,VIRTUS_ORG_MENTORSHIP_ENABLED:"false"}},{signedIn:false}]){
  const no=fixture(options);assert.equal(await no.entitlement(),false);assert.equal(no.rpcs.length,0);assertNoPersonalWrites(no);
 }
 for(const options of [{allowed:false},{allowed:1},{allowed:null}]){
  const no=fixture(options);assert.equal(await no.entitlement(),false);assert.equal(no.rpcs.length,1);assertNoPersonalWrites(no);
 }
 for(const options of [{membershipError:true},{rpcError:true}]){
  const failure=fixture(options);await assert.rejects(failure.entitlement(),/verification unavailable/);assertNoPersonalWrites(failure);
 }
});
test("Mentor access checks feature flags, active membership and authorized organization",()=>{
 assert.match(entitlement,/VIRTUS_ORG_MENTORSHIP_ENABLED/);
 assert.match(entitlement,/VIRTUS_ORGANIZATIONS_ENABLED/);
 assert.match(entitlement,/\.eq\("status","active"\)/);
 assert.match(entitlement,/virtus_organization_access/);
 assert.match(entitlement,/if\(allowed===true\) return true/);
 assert.match(entitlement,/if\(error\) throw/);
});
test("organization links to full Mentor and limits HR workspace by role",()=>{
 assert.match(workspace,/\/organizations\/learning\?organizationId/);
 assert.match(employeeLearning,/Open my Mentor/);
 assert.match(employeeLearning,/href="\/"/);
 assert.match(workspace,/\["owner","admin"\]\.includes\(m\.role\)/);
});
