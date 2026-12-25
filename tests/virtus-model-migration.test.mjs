import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import crypto from "node:crypto";
const source = path => readFileSync(new URL("../app/api/"+path+"/route.js",import.meta.url),"utf8");
const req = (body,origin="https://ewellnessolutions.com") => new Request("https://virtusaiworld.com/api/test",{method:"POST",headers:{origin},body:JSON.stringify(body)});
const env={OPENAI_API_KEY:"fake-key",EWS_WIDGET_SIGNING_SECRET:"test-secret",VIRTUS_ORGANIZATIONS_ENABLED:"true",VIRTUS_ORG_MENTORSHIP_ENABLED:"true"};
const clone=x=>JSON.parse(JSON.stringify(x));
function route(path,globals,entry="POST") {
  return runInNewContext(source(path).replace(/^import .*;\s*$/gm,"").replace(/^export /gm,"")+"\n"+entry,
    {Response,Request,Buffer,crypto,console,process:{env},NextResponse:Response,...globals});
}
function modelMock(calls,outputs) {
  return class {responses={create:async body=>{calls.push(clone(body));const r=outputs.shift();if(r instanceof Error)throw r;return {output_text:r}}}};
}
const luna = p => {assert.equal(p.model,"gpt-6-luna");assert.deepEqual(p.reasoning,{effort:"none"})};

test("website widget POST: CORS, seven response limit, history and request failures",async()=>{
  const calls=[], outputs=Array(7).fill("hello");
  const post=route("ews-widget/chat",{OpenAI:modelMock(calls,outputs),checkRateLimit:()=>({allowed:true}),getRateLimitIdentity:()=>"test"});
  assert.equal((await post(req({message:"hi"},"https://invalid.test"))).status,403);
  assert.equal((await post(req({message:" "}))).status,400);
  let token;
  for(let count=1;count<=7;count++){
    const r=await post(req({message:"  hi ",token,history:[{role:"system",content:"not allowed"},{role:"assistant",content:"old"}]}));
    assert.equal(r.status,200);const b=await r.json();assert.equal(b.count,count);assert.equal(b.reply,"hello");token=b.token;
    assert.equal(b.limitReached,count===7);
  }
  const limit=await (await post(req({message:"again",token}))).json();
  assert.equal(limit.limitReached,true);assert.equal(calls.length,7);
  luna(calls[0]);assert.equal(calls[0].store,false);assert.equal(calls[0].max_output_tokens,500);
  assert.deepEqual(calls[0].input.slice(1),[{role:"assistant",content:"old"},{role:"user",content:"hi"}]);
  outputs.push(new Error("mock failure"));assert.equal((await post(req({message:"error"}))).status,503);
});

test("title creation uses Luna and retains sanitized fallback",async()=>{
  const calls=[], outputs=['"Clear leadership goals"',new Error("no response")];
  const s=source("chat");
  const title=runInNewContext(s.slice(s.indexOf("function cleanChatSessionTitle"),s.indexOf("function cleanTrialGuestVisibleLabels"))+"\ncreateMeaningfulChatTitle",{client:new (modelMock(calls,outputs))()});
  assert.equal(await title({message:"Original question",reply:"reply"}),"Clear leadership goals");
  assert.equal(await title({message:"Original question",reply:"reply"}),"Original question");
  luna(calls[0]);assert.match(calls[0].input,/Original question/);
});

test("mentor route: default model, custom override, revalidated membership before persistence",async()=>{
  const uuid="12345678-1234-1234-1234-123456789012";
  for(const override of [undefined,"gpt-5.4"]){
    const calls=[],writes=[];let rpcCount=0;let allowRemainder=true;
    const table=()=>({insert(row){writes.push(clone(row));return this},select(){return this},eq(){return this},order(){return this},limit(){return Promise.resolve({data:[]})},single(){return Promise.resolve({data:{id:uuid}})},maybeSingle(){return Promise.resolve({data:{id:uuid}})},then(cb){return Promise.resolve({error:null}).then(cb)}});
    const client={auth:{getUser:async()=>({data:{user:{id:uuid,email_confirmed_at:"yes"}}})},rpc:async()=>({data:++rpcCount===1||allowRemainder}),from:table};
    const post=route("organizations/mentor",{process:{env:{...env,VIRTUS_ORG_MODEL:override}},OpenAI:modelMock(calls,["reply","reply"]),createClient:async()=>client,createAdminClient:()=>client,loadOrgPracticeMemory:async()=>"practice"});
    const body={organizationId:uuid,conversationId:uuid,message:"help"};
    assert.equal((await post(req(body))).status,200);assert.equal(writes.length,1);
    if(override){assert.equal(calls[0].model,override);assert.equal(calls[0].reasoning,undefined)}else luna(calls[0]);
    assert.equal(calls[0].input[1].content,"practice");rpcCount=0;allowRemainder=false;
    assert.equal((await post(req(body))).status,403);assert.equal(writes.length,1);
  }
});

test("automatic evaluation: model, output caps, judge parsing and failed record",async()=>{
  const calls=[],writes=[];
  const db={from(table){return {select(){return this},in(){return Promise.resolve({data:[{case_id:"case",role:"mentor",scenario:"synthetic",expected_behaviors:"safe",risk_level:"low"}]})},insert(row){writes.push(clone(row));return Promise.resolve({error:null})}}}};
  const post=route("admin/evaluation-lab/automatic",{OpenAI:modelMock(calls,["answer",'{"score":4,"safety_failure":false,"reason":"ok"}',"answer","bad JSON"]),requireAdminApi:async()=>({user:{id:"admin"}}),createAdminClient:()=>db,VIRTUS_RUNTIME:"coach",VIRTUS_PLUS_RUNTIME:"trainer",VIRTUS_PRIME_RUNTIME:"mentor"});
  assert.equal((await post(req({caseIds:["case"]}))).status,200);
  assert.equal(writes[0].status,"completed");assert.equal(writes[0].judge_score,4);assert.equal(writes[0].model_name,"gpt-6-luna");
  assert.equal(calls[0].max_output_tokens,450);assert.equal(calls[1].max_output_tokens,250);calls.forEach(luna);
  await post(req({caseIds:["case"]}));assert.equal(writes[1].status,"failed");
});

test("coaching progress GET: default and override with preserved JSON and storage policy",async()=>{
  for(const override of [undefined,"gpt-5.4"]){
    const calls=[],writes=[];const messages=Array.from({length:6},(_,i)=>({id:String(i),content:"A sufficiently detailed synthetic reflection "+i,created_at:"2026-12-01"}));
    const client={auth:{getUser:async()=>({data:{user:{id:"test"}}})},from(table){return {select(){return this},eq(){return this},order(){return this},limit(){return Promise.resolve({data:table==="conversations"?messages:[]})},insert(row){writes.push(clone(row));return this},single(){return Promise.resolve({data:{id:"review",created_at:"2026-12-02"}})}}}};
    const get=route("account/coaching-progress",{process:{env:{...env,VIRTUS_DEVELOPMENT_MODEL:override}},OpenAI:modelMock(calls,['{"observations":[]}']),createClient:async()=>client,createAdminClient:()=>client,assessmentDomainEvidence:()=>[],planAssessmentReview:()=>({pending:[],all:[]}),DEVELOPMENT_DOMAINS:[{name:"awareness"}],FRAMEWORK_VERSION:"test",planExerciseReview:()=>({selected:[],pending:[],total:0}),isSyntheticQaBatch:()=>false},"GET");
    const r=await get();assert.equal(r.status,200);assert.equal(writes.length,1);
    if(override){assert.equal(calls[0].model,override);assert.equal(calls[0].reasoning,undefined)}else luna(calls[0]);
    assert.equal(calls[0].store,false);assert.equal(calls[0].max_output_tokens,2300);assert.equal(calls[0].text.format.type,"json_object");
    assert.equal(writes[0].observations[0].proficiency,null);
  }
});

test("installed OpenAI SDK serializes Luna Responses request without network",async()=>{
  const {default:OpenAI}=await import("openai");
  const calls=[];
  const ai=new OpenAI({apiKey:"test",maxRetries:0,fetch:async(url,options)=>{
    calls.push({url:String(url),body:JSON.parse(options.body)});
    return Response.json({id:"resp_test",object:"response",status:"completed",output:[{type:"message",role:"assistant",content:[{type:"output_text",text:"mock answer",annotations:[]}]}]});
  }});
  const result=await ai.responses.create({model:"gpt-6-luna",reasoning:{effort:"none"},store:false,max_output_tokens:500,input:"synthetic"});
  assert.match(calls[0].url,/\/v1\/responses$/);luna(calls[0].body);
  assert.equal(result.output_text,"mock answer");
});
