import test from "node:test";
import assert from "node:assert/strict";
import {getLiveConfig,verifyLivePlatform,makeLiveHostOnboarding,LIVE_PATH} from "../lib/virtus-connect-live.mjs";
const user={id:"00000000-0000-0000-0000-000000000010",email:"test@example.test",email_confirmed_at:"2026-12-12",is_anonymous:false};
const preview={
  VERCEL_ENV:"preview",VIRTUS_CONNECT_LIVE_ENABLED:"1",VIRTUS_CONNECT_LIVE_ONBOARDING:"1",
  VIRTUS_CONNECT_LIVE_KEY:"rk_live_"+"fakeForMock",VIRTUS_CONNECT_LIVE_ACCOUNT:"acct_EWS",
  VIRTUS_CONNECT_LIVE_USERS:user.id,VIRTUS_CONNECT_LIVE_ORIGIN:"https://private.example.test",VIRTUS_CONNECT_LIVE_COUNTRIES:"GB,GR"
};
const production={...preview,VERCEL_ENV:"production",VIRTUS_CONNECT_LIVE_ORIGIN:"https://virtusaiworld.com"};
test("fails closed for wrong mode, broad secret, absent allowlist or incorrect origin", ()=>{
  for(const env of [
    {...preview,VIRTUS_CONNECT_LIVE_ENABLED:"0"},{...preview,VERCEL_ENV:"development"},
    {...preview,VIRTUS_CONNECT_LIVE_KEY:"rk_test_"+"X"},{...preview,VIRTUS_CONNECT_LIVE_KEY:"sk_live_"+"X"},
    {...preview,VIRTUS_CONNECT_LIVE_USERS:""},{...preview,VIRTUS_CONNECT_LIVE_ORIGIN:"https://virtusaiworld.com"},
    {...production,VIRTUS_CONNECT_LIVE_ORIGIN:"https://other.example.test"},{...production,VIRTUS_CONNECT_LIVE_COUNTRIES:""},
    {...preview,VIRTUS_CONNECT_LIVE_ORIGIN:"https://user:pass@private.example.test"}
  ]) assert.equal(getLiveConfig(env),null);
});
test("preview remains read-only even when onboarding flag is on",async()=>{
  const c=getLiveConfig(preview);assert.equal(c.writable,false);
  const stripe={v2:{core:{accounts:{create(){throw new Error("should not reach Stripe");}}}}};
  await assert.rejects(makeLiveHostOnboarding(stripe,{},c).open(user,"GR"),{status:403});
});
test("production requires explicit onboarding flag separate from the read-only flag",()=>{
  assert.equal(getLiveConfig({...production,VIRTUS_CONNECT_LIVE_ONBOARDING:"0"}).writable,false);
  assert.equal(getLiveConfig(production).writable,true);
});
test("live preflight checks platform identity before Connect list and never returns host data",async()=>{
  let n=0;
  const stripe={accounts:{retrieve:async()=>({id:"acct_EWS",details_submitted:true,charges_enabled:true})},v2:{core:{accounts:{list:async arg=>{n++;assert.deepEqual(arg,{limit:1});return {data:[{id:"acct_Fixture",contact_email:"hidden@example.test"}]};}}}}};
  assert.deepEqual(await verifyLivePlatform(stripe,getLiveConfig(preview)),{state:"live_connection_verified",onboardingEnabled:false});
  stripe.accounts.retrieve=async()=>({id:"acct_Unrelated",details_submitted:true,charges_enabled:true});
  await assert.rejects(verifyLivePlatform(stripe,getLiveConfig(preview)),/Unexpected or inactive/);
  assert.equal(n,1);
});
test("enabled production uses its own key namespace and routes onboarding back to live Virtus",async()=>{
  const c=getLiveConfig(production);
  const calls=[];
  const stripe={v2:{core:{accounts:{create:async (body,opts)=>{calls.push([body,opts]);return {id:"acct_Host"};}},accountLinks:{create:async body=>{calls.push(body);return {url:"https://connect.stripe.com/fixture"};}}}}};
  const store={find:async()=>null,reserve:async(_id,country,email)=>({country,contact_email:email,reservation_id:"live-1",created_at:new Date().toISOString()}),bind:async()=>{}};
  await makeLiveHostOnboarding(stripe,store,c).open(user,"GB");
  assert.equal(calls[0][1].idempotencyKey,"virtus-connect-live-host-live-1");
  assert.equal(calls[0][0].configuration.recipient.capabilities.stripe_balance.stripe_transfers.requested,true);
  assert.equal(calls[1].use_case.account_onboarding.return_url,"https://virtusaiworld.com"+LIVE_PATH);
  assert.equal(calls[1].use_case.account_onboarding.refresh_url,"https://virtusaiworld.com"+LIVE_PATH);
});

import {readFileSync} from "node:fs";
import vm from "node:vm";
import {isPilotUser,PilotError} from "../lib/virtus-connect-pilot.mjs";

function loadRoute(env,{userOverride=user}={}) {
  const source=readFileSync(new URL("../app/api/companion/connect/route.js",import.meta.url),"utf8")
    .replace(/^import .*;$/gm,"").replace(/^export (?:const|async function) /gm,s=>s.slice(7));
  const paths=[];
  const cx={
    Response,process:{env},isPilotUser,PilotError,getLiveConfig,verifyLivePlatform,makeLiveHostOnboarding,
    createClient:async()=>({
      auth:{getUser:async()=>({data:{user:userOverride}})},
      from:()=>({select(){return this;},eq(){return this;},maybeSingle:async()=>({data:{user_id:user.id}})})
    }),
    createAdminClient:()=>{throw new Error("A read-only or rejected request must not open the mapping DB.");},
    Stripe:class {
      accounts={retrieve:async()=>{paths.push("GET /v1/account");return {id:"acct_EWS",details_submitted:true,charges_enabled:true};}};
      v2={core:{accounts:{list:async()=>{paths.push("GET /v2/core/accounts");return {data:[]};}}}};
    }
  };
  return {...vm.runInNewContext(source+"\n;({GET,POST})",cx),paths};
}
test("actual preview route returns a redacted live check and rejects all writes",async()=>{
  const route=loadRoute(preview);
  const get=await route.GET();
  assert.equal(get.status,200);assert.equal(get.headers.get("cache-control"),"private, no-store");
  assert.deepEqual(await get.json(),{state:"live_connection_verified",onboardingEnabled:false});
  assert.deepEqual(route.paths,["GET /v1/account","GET /v2/core/accounts"]);
  assert.equal((await route.POST(new Request("https://private.example.test/api/companion/connect",{method:"POST"}))).status,403);
  assert.equal(route.paths.length,2);
});
test("actual route refuses non-allowlisted users and production POSTs without same-origin consent",async()=>{
  const denied=loadRoute(preview,{userOverride:{...user,id:"00000000-0000-0000-0000-000000000011"}});
  assert.equal((await denied.GET()).status,404);
  assert.deepEqual(denied.paths,[]);
  const prod=loadRoute(production);
  const post=(origin,body)=>new Request("https://virtusaiworld.com/api/companion/connect",{method:"POST",headers:{origin,"Content-Type":"application/json"},body:JSON.stringify(body)});
  assert.equal((await prod.POST(post("https://not-virtus.example.test",{country:"GB",consent:true}))).status,403);
  assert.equal((await prod.POST(post("https://virtusaiworld.com",{country:"GB"}))).status,400);
  assert.equal((await prod.POST(post("https://virtusaiworld.com",{country:"GB",consent:true,accountId:"acct_Unrelated"}))).status,400);
  assert.deepEqual(prod.paths,[]);
});
