import http from "node:http";
import {timingSafeEqual,createHmac} from "node:crypto";
import {WebSocketServer} from "ws";
import {startSession} from "./session.mjs";
import {serveCall} from "./call-lifecycle.mjs";
const configured=()=>Boolean(process.env.OPENAI_API_KEY&&process.env.TALKING_AVATAR_API_KEY&&process.env.COMPANION_BRIDGE_SECRET);
const server=http.createServer((req,res)=>{res.setHeader("Content-Type","application/json");res.end(JSON.stringify({service:"virtus-companion-avatar",configured:configured()}));});
const wss=new WebSocketServer({noServer:true,maxPayload:65536});
const used=new Map();let active=false;
server.on("upgrade",(req,socket,head)=>{try{const url=new URL(req.url,"http://localhost");const token=url.searchParams.get("ticket")||"";const [nonce,expiry,sig]=token.split(".");const companion=url.searchParams.get("companion")||"male";const now=Date.now();for(const [k,v] of used)if(v<now)used.delete(k);if(!configured()||active||url.pathname!=="/session"||!["male","female"].includes(companion)||!nonce||!expiry||!sig||!Number.isFinite(Number(expiry))||Number(expiry)<now||Number(expiry)>now+60000||used.has(nonce))throw Error();const expected=createHmac("sha256",process.env.COMPANION_BRIDGE_SECRET).update(nonce+"."+expiry+(companion==="female"?".female":"")).digest("hex");if(sig.length!==expected.length||!timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))throw Error();used.set(nonce,Number(expiry));active=true;wss.handleUpgrade(req,socket,head,ws=>wss.emit("connection",ws,companion));}catch{socket.destroy();}});
wss.on("connection", (ws,companion) => {
 void serveCall(ws,companion,startSession,()=>{active=false;});
});
server.listen(Number(process.env.PORT)||8080,"0.0.0.0");
