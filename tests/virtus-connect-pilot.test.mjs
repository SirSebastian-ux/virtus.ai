import test from "node:test";
import assert from "node:assert/strict";
import {getPilotConfig,isPilotUser,makePilot} from "../lib/virtus-connect-pilot.mjs";
const user={id:"00000000-0000-0000-0000-000000000001",email:"fixture@example.test",email_confirmed_at:"2026-12-12",is_anonymous:false};
const env={VERCEL_ENV:"preview",VIRTUS_CONNECT_TEST_ENABLED:"1",VIRTUS_CONNECT_TEST_KEY:"rk_test_"+"fixture",VIRTUS_CONNECT_TEST_USERS:user.id,VIRTUS_CONNECT_TEST_COUNTRIES:"GR,GB",VIRTUS_CONNECT_TEST_ORIGIN:"https://preview.example.test"};
const valid=getPilotConfig(env);
function mock(failBind=false){
  let cap="restricted";
  let hosted="https://connect.stripe.com/setup/test_one";
  const rows=new Map(), calls=[];
  const core={accounts:{
    async create(body,options){ calls.push(["create",body,options]);return {id:"acct_TestOne"}; },
    async retrieve(id,query){calls.push(["status",id,query]);return {id,configuration:{recipient:{capabilities:{stripe_balance:{stripe_transfers:{status:cap}}}}}};}
  },
  accountLinks:{async create(body){calls.push(["link",body]);return {url:hosted};}}};
  const store={async find(id){return rows.get(id);},
    async reserve(id,country,email) {
      if(!rows.has(id))rows.set(id,{reservation_id:"abc",country,contact_email:email,created_at:"2026-12-12T03:00:00Z"});
      return rows.get(id);
    },
    async bind(id,res,account){
      if(failBind){failBind=false;throw new Error("Test write failure");}
      rows.get(id).stripe_account_id=account;
    }
  };
  return {api:makePilot({core,store,config:valid,now:()=>Date.parse("2026-12-12T04:00:00Z")}), rows,calls,setStatus(s){cap=s;},setLink(l){hosted=l;}};
}
test("refuses missing flags, production, live keys, invalid origins and absent allowlists",()=>{
  for(const patch of [{VERCEL_ENV:"production"},{VIRTUS_CONNECT_TEST_ENABLED:"0"},{VIRTUS_CONNECT_TEST_KEY:"rk_live_"+"fixture"},{VIRTUS_CONNECT_TEST_ORIGIN:"https://preview.example.test/not-root"},{VIRTUS_CONNECT_TEST_ORIGIN:"http://preview.example.test"},{VIRTUS_CONNECT_TEST_USERS:""},{VIRTUS_CONNECT_TEST_COUNTRIES:""}])assert.equal(getPilotConfig({...env,...patch}),null);
});
test("rejects a signed-in but non-allowlisted user, anonymous user or unconfirmed email",async()=>{
  const m=mock();for(const x of [{...user,id:"00000000-0000-0000-0000-000000000010"},{...user,is_anonymous:true},{...user,email_confirmed_at:null}]){
    assert.equal(isPilotUser(x,valid),false);
    await assert.rejects(m.api.open(x,"GB"),{status:403});
  }
  assert.deepEqual(m.calls,[]);
});
test("works with multiple configured countries and refuses an unconfigured country",async()=>{
  const m=mock();await assert.rejects(m.api.open(user,"AB"),{status:400});
  await m.api.open(user,"gb");
  assert.equal(m.calls[0][1].identity.country,"gb");
});
test("requests recipient onboarding only, using the verified contact and Express dashboard",async()=>{
  const m=mock();const link=await m.api.open(user,"GR");
  assert.equal(link.url,"https://connect.stripe.com/setup/test_one");
  const payload=m.calls[0][1];
  assert.equal(payload.contact_email,user.email);
  assert.equal(payload.dashboard,"express");
  assert.deepEqual(payload.defaults.responsibilities,{fees_collector:"application",losses_collector:"application"});
  assert.deepEqual(payload.configuration,{recipient:{capabilities:{stripe_balance:{stripe_transfers:{requested:true}}}}});
  assert.equal(m.calls[1][1].use_case.type,"account_onboarding");
  assert.deepEqual(m.calls[1][1].use_case.account_onboarding.configurations,["recipient"]);
  assert.equal(m.calls[1][1].use_case.account_onboarding.return_url,"https://preview.example.test/companion/connect-test");
  assert.equal(m.calls[1][1].use_case.account_onboarding.refresh_url,"https://preview.example.test/companion/connect-test");
});
test("fresh link reuses the same connected account and cannot change the saved country",async()=>{
  const m=mock();await m.api.open(user,"GR");await m.api.open(user,null);
  assert.equal(m.calls.filter(x=>x[0]==="create").length,1);
  assert.equal(m.calls.filter(x=>x[0]==="link").length,2);
  await assert.rejects(m.api.open(user,"GB"),{status:409});
});
test("reuses the same account creation idempotency key after a database write failure",async()=>{
  const m=mock(true);await assert.rejects(m.api.open(user,"GR"),/Test write failure/);
  await m.api.open({...user,email:"new@example.test"},"GR");
  assert.deepEqual(m.calls[0],m.calls[1]);
});
test("cannot resume orphan reservations outside the retry window",async()=>{
  const m=mock();m.rows.set(user.id,{reservation_id:"old",country:"GR",created_at:"2026-12-10T00:00:00Z"});
  await assert.rejects(m.api.open(user,"GR"),{status:409});
  assert.deepEqual(m.calls,[]);
});
test("Stripe state, not the return link, decides transfer capability",async()=>{
  const m=mock();assert.deepEqual(await m.api.status(user.id),{state:"not_started",country:null});
  await m.api.open(user,"GR");
  assert.equal((await m.api.status(user.id)).state,"incomplete");
  m.setStatus("pending");assert.equal((await m.api.status(user.id)).state,"under_review");
  m.setStatus("active");assert.equal((await m.api.status(user.id)).state,"transfer_enabled");
  assert.deepEqual(m.calls.at(-1),["status","acct_TestOne",{include:["configuration.recipient","requirements"]}]);
});
test("rejects a hosted link pointing outside Stripe Connect",async()=>{
  const m=mock();m.setLink("https://connect.stripe.com.example.test/");
  await assert.rejects(m.api.open(user,"GR"),/Unexpected hosted URL/);
});
