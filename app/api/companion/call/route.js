import {createClient} from "@/lib/supabase-server";
import {createAdminClient} from "@/lib/supabase-admin";
import {callService,issueToken,observe,closeRoom,terminal,publicSession} from "@/lib/companion-sessions";
export const dynamic="force-dynamic";
const reply=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"private, no-store"}});
const validId=id=>typeof id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export async function POST(req){
 if(req.headers.get("origin")!==new URL(req.url).origin)return reply({error:"Invalid origin."},403);
 const db=await createClient();const {data:{user},error}=await db.auth.getUser();if(error||!user||user.is_anonymous||!user.email_confirmed_at)return reply({error:"Sign in required."},401);
 let b;try{const raw=await req.text();if(raw.length>1000)return reply({error:"Request too large."},413);b=JSON.parse(raw)}catch{return reply({error:"Invalid request."},400)}
 if(!b||!validId(b.id)||!["join","observe","end"].includes(b.action))return reply({error:"Invalid call request."},400);
 const admin=createAdminClient();
 const {data:r,error:re}=await admin.from("virtus_companion_pilot_requests").select("id,requester_id,companion_id,requester_name,companion_name,status,minutes,rate_cents").eq("id",b.id).or("requester_id.eq."+user.id+",companion_id.eq."+user.id).maybeSingle();
 if(re||!r||r.rate_cents!==0)return reply({error:"Conversation unavailable."},403);
 try{
 const {data:existing,error:se}=await admin.from("virtus_companion_sessions").select("*").eq("request_id",r.id).maybeSingle();if(se)throw Error("Session lookup failed.");
 if(existing&&terminal(existing)){if(!existing.room_closed_at){const {service}=callService();await closeRoom(admin,service,r)}return reply({session:publicSession(existing),serverTime:new Date().toISOString()})}
 if(b.action==="join"){if(r.status!=="accepted")return reply({error:"An accepted request is required."},403);const result=await issueToken(admin,r,user);return reply({...result,serverTime:new Date().toISOString()})}
 if(!existing)return reply({error:"Join the conversation first."},409);
 const {service}=callService();const session=await observe(admin,service,r,{end:b.action==="end"});
 if(terminal(session))await closeRoom(admin,service,r);
 return reply({session:publicSession(session),serverTime:new Date().toISOString()});
 }catch(e){console.error("companion call error",e?.name);return reply({error:"Unable to synchronize the conversation. Please retry."},503)}
}
