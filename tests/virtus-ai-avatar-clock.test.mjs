import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { EventEmitter } from "node:events";
import vm from "node:vm";
import { serveCall, SESSION_MS, STARTUP_MS } from "../services/companion-avatar/call-lifecycle.mjs";

function fakeClock() {
  let time = 0, next = 0;
  const jobs = new Map();
  const add = (fn, ms, repeat = 0) => { jobs.set(++next,{at:time+ms,fn,repeat}); return next; };
  return {
    performance:{now:()=>time},
    setTimeout:(fn,ms)=>add(fn,ms),setInterval:(fn,ms)=>add(fn,ms,ms),
    clearTimeout:id=>jobs.delete(id),clearInterval:id=>jobs.delete(id),
    jump(to,{run=true}={}) {
      time=to;
      if (!run) return;
      for (const [id,job] of [...jobs].sort((a,b)=>a[1].at-b[1].at)) {
        if (job.at>time||!jobs.has(id)) continue;
        if (job.repeat) job.at=time+job.repeat; else jobs.delete(id);
        job.fn();
      }
    }
  };
}

function fakeBridge() {
  const clock=fakeClock(), ws=new EventEmitter(), sent=[], audio=[];
  let handlers, cleanup=0, released=0;
  Object.assign(ws,{
    readyState:1,
    send(raw){sent.push(JSON.parse(raw))},
    close(code,reason){this.readyState=3;this.reason=reason;this.emit("close")}
  });
  const attached=serveCall(ws,"male",async opts=>{
    handlers=opts;
    return {close(){cleanup++},handleView:async()=>({ok:true}),appendAudio(x){audio.push(x)}};
  },()=>{released++},clock);
  return {clock,ws,sent,audio,attached,ready:()=>handlers.onEvent({type:"ready"}),
    message:async event=>{
      await Promise.all(ws.listeners("message").map(fn=>fn(JSON.stringify(event))));
    }, counts:()=>[cleanup,released]};
}

test("bridge waits for voice and video, then expires independently at five minutes",async()=>{
  const f=fakeBridge();await f.attached;
  await f.message({type:"begin"});
  assert.equal(f.sent.filter(x=>x.type==="session_started").length,0);
  f.clock.jump(32_000);f.ready();
  await f.message({type:"begin"});
  assert.equal(f.sent.filter(x=>x.type==="session_started").length,0);
  await f.message({type:"view",id:"v1",body:{}});
  f.clock.jump(35_000);
  await f.message({type:"begin"});
  assert.equal(f.sent.at(-1).remainingMs,SESSION_MS);
  f.clock.jump(50_000);await f.message({type:"begin"});
  assert.equal(f.sent.at(-1).remainingMs,285_000); // no reset on duplicate
  f.clock.jump(334_999);assert.equal(f.ws.readyState,1);
  await f.message({type:"audio",audio:"AA=="});
  f.clock.jump(335_000);
  assert.equal(f.ws.reason,"time_limit");
  assert.deepEqual(f.sent.at(-1),{type:"session_ended",reason:"time_limit"});
  assert.deepEqual(f.counts(),[1,1]);
  await f.message({type:"audio",audio:"AA=="});
  assert.deepEqual(f.audio,["AA=="]);
});

test("bridge refuses audio once the deadline passes even if its timer callback is delayed",async()=>{
  const f=fakeBridge();await f.attached;f.ready();
  await f.message({type:"view",id:"v1",body:{}});
  await f.message({type:"begin"});
  f.clock.jump(SESSION_MS+100,{run:false});
  await f.message({type:"audio",audio:"AA=="});
  assert.deepEqual(f.audio,[]);assert.equal(f.ws.reason,"time_limit");
});

test("unready calls time out without starting the five-minute clock",async()=>{
  const f=fakeBridge();await f.attached;f.ready();
  await f.message({type:"audio",audio:"AA=="});
  f.clock.jump(STARTUP_MS);
  assert.equal(f.ws.reason,"startup_timeout");
  assert.deepEqual(f.audio,[]);assert.deepEqual(f.counts(),[1,1]);
});

test("a provider that finishes starting after timeout is still closed",async()=>{
  const clock=fakeClock(), ws=new EventEmitter();
  let release=0, cleanup=0, resolve;
  Object.assign(ws,{readyState:1,send(){},close(){this.readyState=3;}});
  const pending=serveCall(ws,"female",()=>new Promise(r=>{resolve=r}),()=>{release++},clock);
  clock.jump(STARTUP_MS);
  resolve({close(){cleanup++}});
  await pending;
  assert.deepEqual([cleanup,release,ws.readyState],[1,1,3]);
});

const source=readFileSync(new URL("../app/companion/realistic/page.js",import.meta.url),"utf8")
  .replace(/^import .*;$/gm,"")
  .replace("export default function","function")
  .replace(/await import\([^\n]+\);/,"await Promise.resolve(mockSdk);")
  .replace(/ return <main[\s\S]*?\n}\s*$/," return {start, stop};\n}\n")+"\nresult=Realistic();";

function fakeBrowser() {
  const clock=fakeClock(), states=[], tracks=[], sent=[];
  let socket, view, audio, videoClosed=0;
  class Socket {
    constructor(){socket=this;this.readyState=1;this.bufferedAmount=0}
    send(raw){sent.push(JSON.parse(raw))}
    close(){this.readyState=3;this.onclose?.({reason:""})}
  }
  const track={stopped:false,stop(){this.stopped=true}};tracks.push(track);
  class Context {
    constructor(){audio=this;this.sampleRate=24000;this.destination={}}
    async resume(){}
    createMediaStreamSource(){return {connect(){},disconnect(){}}}
    createScriptProcessor(){return this.processor={connect(){},disconnect(){this.stopped=true}}}
    createGain(){return {gain:{value:1},connect(){}}}
    async close(){this.closed=true}
  }
  const sandbox={...clock, result:null, btoa, WebSocket:Socket, AudioContext:Context,
    useRef:current=>({current}),useEffect(){},
    useState(initial){const i=states.length;states.push(initial);return [initial,value=>{states[i]=value}]},
    fetch:async()=>({ok:true,json:async()=>({url:"wss://fixture.invalid"})}),
    navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>tracks,getAudioTracks:()=>tracks})}},
    mockSdk:{LiveAvatarView:class{constructor(opts){view=opts}async connect(){}disconnect(){videoClosed++}}}
  };
  vm.runInNewContext(source,sandbox);
  return {clock,states,track,sent,controls:sandbox.result,socket:()=>socket,video:()=>view,audio:()=>audio,videoClosed:()=>videoClosed,
    event:event=>socket.onmessage({data:JSON.stringify(event)})};
}

test("client waits for audible video and server acknowledgment, then ends without an end message",async()=>{
  const f=fakeBrowser();await f.controls.start();
  await f.event({type:"connected"});
  f.clock.jump(12_000);
  await f.event({type:"ready"});f.video().onStatus("muted");
  assert.equal(f.states[5],false);
  assert.deepEqual(f.sent,[]);
  f.clock.jump(20_000);f.video().onStatus("live");
  assert.equal(f.sent.at(-1).type,"begin");
  assert.equal(f.states[5],false);
  await f.event({type:"session_started",remainingMs:SESSION_MS});
  assert.deepEqual(f.states.slice(4,6),[300,true]);
  f.clock.jump(21_000);assert.equal(f.states[4],299);
  f.clock.jump(319_999);assert.equal(f.states[4],1);
  f.clock.jump(320_000);
  assert.equal(f.states[4],0);
  assert.equal(f.states[0],"Five-minute preview ended");
  assert.equal(f.socket().readyState,3);
  assert(f.track.stopped && f.audio().closed && f.audio().processor.stopped);
  assert.equal(f.videoClosed(),1);
});

test("client honors the server cutoff immediately and ignores duplicate start events",async()=>{
  const f=fakeBrowser();await f.controls.start();
  await f.event({type:"connected"});await f.event({type:"ready"});f.video().onStatus("live");
  await f.event({type:"session_started",remainingMs:SESSION_MS});
  f.clock.jump(15_000);await f.event({type:"session_started",remainingMs:SESSION_MS});
  assert.equal(f.states[4],285);
  await f.event({type:"session_ended",reason:"time_limit"});
  assert.equal(f.states[0],"Five-minute preview ended");
  assert(f.track.stopped);
});

test("client releases media if the bridge never acknowledges start",async()=>{
  const f=fakeBrowser();await f.controls.start();
  f.clock.jump(60_000);
  assert.equal(f.states[0],"Connection timed out. Please try again.");
  assert(f.track.stopped && f.audio().closed);
});

test("older preview clients still start on their first audio after readiness",async()=>{
  const f=fakeBridge();await f.attached;
  f.clock.jump(12_000);f.ready();
  await f.message({type:"view",id:"legacy",body:{}});
  await f.message({type:"audio",audio:"AA=="});
  assert.deepEqual(f.audio,["AA=="]);
  f.clock.jump(311_999);assert.equal(f.ws.readyState,1);
  f.clock.jump(312_000);assert.equal(f.ws.reason,"time_limit");
});
