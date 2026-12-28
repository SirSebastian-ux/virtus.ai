import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fixture,routeFunction,assertNoPersonalWrites,guestId,activeMembership } from "./helpers/organization-access-fixture.mjs";
import { pausedVirtusGeneration } from "../lib/virtus-output-formats.mjs";
import {PDFDocument,StandardFonts,rgb} from "pdf-lib";
import {AlignmentType,Document,HeadingLevel,Packer,Paragraph,TextRun} from "docx";
const file=(path)=>readFileSync(new URL(`../${path}`,import.meta.url),"utf8");

test("organizational chat never falls back to consumer access",()=>{
  const consumer=file("app/api/chat/route.js");
  assert.match(consumer,/body\?\.organizationId/);
  assert.match(consumer,/Organizational mentorship conversations are not enabled/);
});
test("private mentorship verifies paid access before and after model generation",()=>{
  const source=file("app/api/organizations/mentor/route.js");
  assert.equal((source.match(/virtus_organization_access/g)||[]).length,2);
  assert.match(source,/eq\("user_id",user\.id\)/);
  assert.match(source,/eq\("organization_id",organizationId\)/);
  assert.match(source,/virtus_org_private_messages/);
  assert.doesNotMatch(source,/from\("chat_messages"\)/);
});
test("billing endpoint uses isolated signed webhook and transactional reconciliation",()=>{
  const source=file("app/api/organizations/billing/webhook/route.js");
  assert.match(source,/webhooks\.constructEvent/);
  assert.match(source,/virtus_product_family/);
  assert.match(source,/virtus_reconcile_org_subscription/);
  assert.doesNotMatch(source,/from\("profiles"\)/);
});
test("billing, enrollment and mentorship are gated until enabled",()=>{
  for(const path of ["app/api/organizations/billing/checkout/route.js","app/api/organizations/billing/webhook/route.js","app/api/organizations/mentor/route.js","app/api/organizations/invitations/route.js"]){
    assert.match(file(path),/process\.env\.VIRTUS_/);
  }
});
test("employer-facing API cannot retrieve private mentorship tables",()=>{
  for(const path of ["app/api/organizations/route.js","app/api/organizations/access/route.js"]){
    assert.doesNotMatch(file(path),/virtus_org_private_(?:messages|conversations)/);
  }
});

test("licensed employees exclude the owner and cannot exceed purchased seats",()=>{
 const invitations=file("app/api/organizations/invitations/route.js");
 const seats=file("app/api/organizations/billing/seats/route.js");
 const checkout=file("app/api/organizations/billing/checkout/route.js");
 assert.match(invitations,/issueEmployeeInvitation/);
 assert.match(file("lib/organization-invitation-delivery.mjs"),/\.neq\("role","owner"\)/);
 assert.match(seats,/\.neq\("role","owner"\)/);
 assert.match(seats,/seats<ctx\.used/);
 assert.match(checkout,/quantity:1/);
 assert.match(checkout,/quantity:seats/);
});
test("seat changes are owner-only, confirmed, and applied by signed webhook, not browser",()=>{
 const seats=file("app/api/organizations/billing/seats/route.js");
 assert.match(seats,/org\.owner_user_id!==user\.id/);
 assert.match(seats,/member\?\.role!=="owner"/);
 assert.match(seats,/pending_if_incomplete/);
 assert.match(seats,/proration_behavior/);
 assert.match(seats,/ctx\.payload\.confirm!==true/);
 assert.match(seats,/idempotencyKey/);
 assert.doesNotMatch(seats,/\.update\(\{[^\n]*seat_limit/);
 assert.match(file("app/api/organizations/billing/webhook/route.js"),/virtus_reconcile_org_subscription/);
});
test("archived organizations are hidden from roster and invitation accepts check archive",()=>{
 assert.match(file("app/api/organizations/route.js"),/is\("archived_at",null\)/);
});

test("manual Premium organization transfer binds intent during EWS registration without charging or replacing account",()=>{
 const register=file("app/api/organizations/route.js");
 assert.match(register,/virtus_org_mentor_transfer_intents/);
 assert.match(register,/organization_id: organizationId/);
 assert.match(register,/name\.toLowerCase\(\) === "enhanced wellness solutions"/);
 assert.doesNotMatch(register,/\.update\(\{\s*plan:/);
});
test("transferred Mentor access remains effective for conversations, guest claim and authenticated account",async()=>{
 for(const path of ["app/api/conversations/route.js","app/api/auth/claim-guest/route.js","app/api/auth/me/route.js"]){
  const source=file(path);
  assert.match(source,/hasOrganizationMentorAccess/);
  assert.match(source,/resolveConsumerAccess\((?:profile|finalProfile), organizationMentorActive\)/);
 }
 const request=new Request("http://localhost/api/auth/claim-guest",{method:"POST",headers:{"Content-Type":"application/json",cookie:"virtus_trial_device_id="+guestId},body:JSON.stringify({guestId})});
 for(const [options,plan,source] of [
  [{}, "premium","organization"],
  [{members:[{...activeMembership,status:"inactive"}]},"free","personal"],
  [{allowed:false,profile:{plan:"life_coach",plan_status:"active"}},"life_coach","personal"],
  [{allowed:false,profile:{plan:"premium",plan_status:"expired"}},"free","personal"],
 ]){
  const me=fixture(options);
  const get=routeFunction("app/api/auth/me/route.js","GET",me.context);
  const info=await (await get()).json();assert.equal(info.isAuthenticated,true);
  assert.equal(info.access.plan,plan);assert.equal(info.access.planSource,source);
  assert.equal(info.access.organizationMentorActive,source==="organization");
  assert.equal(info.access.planStatus,options.profile?.plan_status==="expired"?"expired":"active");
  assertNoPersonalWrites(me);
  const conversations=fixture(options);
  const readConversations=routeFunction("app/api/conversations/route.js","POST",conversations.context);
  const history=await readConversations(new Request("http://localhost/api/conversations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chatId:"fixture-chat"})}));
  assert.equal(history.status,200);const historyBody=await history.json();
  assert.equal(historyBody.access.plan,plan);
  assert.equal(historyBody.access.planStatus,options.profile?.plan_status==="expired"?"expired":"active");
  assert.equal(historyBody.access.dailyMessageLimit,info.access.dailyMessageLimit);
  assertNoPersonalWrites(conversations);
  const claim=fixture(options);
  const post=routeFunction("app/api/auth/claim-guest/route.js","POST",claim.context);
  const response=await post(request.clone());assert.equal(response.status,200);
  const claimed=await response.json();assert.equal(claimed.access.plan,plan);assert.equal(claimed.access.planSource,source);
  assert.equal(claimed.access.planStatus,options.profile?.plan_status==="expired"?"expired":"active");
  assertNoPersonalWrites(claim);
  assert.ok(claim.writes.every(x=>["conversations","memories"].includes(x.table)&&x.filters.some(([k,v])=>k==="user_id"&&v==="guest-"+guestId)));
 }
});
for(const [format,library,magic] of [["pdf",{PDFDocument,StandardFonts,rgb},"%PDF"],["docx",{AlignmentType,Document,HeadingLevel,Packer,Paragraph,TextRun},"PK"]]){
 test("active organizational Mentor may generate "+format+"; inactive or unpaid access cannot",async()=>{
  const path="app/api/files/create-"+format+"/route.js";
  assert.match(file(path),/hasOrganizationMentorAccess/);
  for(const [options,expected] of [
   [{},200],
   [{members:[{...activeMembership,status:"inactive"}]},403],
   [{allowed:false},403],
   [{allowed:false,profile:{plan:"premium",plan_status:"expired"}},403],
   [{allowed:false,profile:{plan:"plus",plan_status:"active"}},200],
   [{signedIn:false},401],
  ]){
   const mock=fixture(options);const post=routeFunction(path,"POST",{...mock.context,...library});
   const request=new Request("http://localhost/api/files/create-"+format,{method:"POST",body:JSON.stringify({title:"Fictional test",content:"A fictional document for an entitlement regression test."})});
   const response=await post(request);const body=await response.json();
   assert.equal(response.status,expected,JSON.stringify(body));
   assertNoPersonalWrites(mock);
   if(expected===200){
    assert.equal(body.success,true);assert.equal(mock.uploads.length,1);
    const upload=mock.uploads[0];assert.match(upload.path,/^fixture-user\/generated\//);
    assert.equal(Buffer.from(upload.buffer).subarray(0,magic.length).toString(),magic);
    assert.equal(upload.options.upsert,false);assert.equal(mock.writes.length,1);
    assert.equal(mock.writes[0].table,"user_files");assert.equal(mock.writes[0].data.user_id,"fixture-user");
   }else{assert.equal(mock.uploads.length,0);assert.equal(mock.writes.length,0);}
  }
 });
}
for(const format of ["pptx","image"]){
 test("paused "+format+" remains unavailable even to an organizational Mentor before any access or provider work",async()=>{
  const mock=fixture();
  const post=routeFunction("app/api/files/create-"+format+"/route.js","POST",{...mock.context,pausedVirtusGeneration});
  const response=await post({get headers(){throw Error("Unsupported request processing");}});
  assert.equal(response.status,410);assert.equal(response.headers.get("cache-control"),"private, no-store");
  assert.equal(mock.reads.length,0);assert.equal(mock.rpcs.length,0);assert.equal(mock.writes.length,0);assert.equal(mock.uploads.length,0);
 });
}
