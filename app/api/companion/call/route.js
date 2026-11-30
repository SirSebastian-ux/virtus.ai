import {AccessToken,RoomServiceClient} from "livekit-server-sdk";
import {createClient} from "@/lib/supabase-server";
import {createAdminClient} from "@/lib/supabase-admin";
export const dynamic="force-dynamic";
const reply=(v,status=200)=>Response.json(v,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(req){
 if(req.headers.get("origin")!==new URL(req.url).origin)return reply({error:"Invalid origin."},403);
 const db=await createClient();const {data:{user},error}=await db.auth.getUser();if(error||!user||user.is_anonymous||!user.email_confirmed_at)return reply({error:"Sign in required."},401);
 let b;try{b=await req.json()}catch{return reply({error:"Invalid request."},400)}
 if(!b||typeof b.id!=="string"||!/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(b.id)||!["join","end"].includes(b.action))return reply({error:"Invalid call request."},400);
 const admin=createAdminClient(),table="virtus_companion_pilot_requests";
 const {data:r,error:re}=await admin.from(table).select("id,requester_id,companion_id,requester_name,companion_name,status,minutes,rate_cents").eq("id",b.id).or("requester_id.eq."+user.id+",companion_id.eq."+user.id).maybeSingle();
 if(re||!r||r.status!=="accepted"||r.rate_cents!==0)return reply({error:"An accepted free conversation request is required."},403);
 const url=process.env.NEXT_PUBLIC_LIVEKIT_URL,key=process.env.LIVEKIT_API_KEY,secret=process.env.LIVEKIT_API_SECRET;if(!url||!key||!secret)return reply({error:"Call service is not configured."},503);
 const name="virtus-human-"+r.id,service=new RoomServiceClient(url.replace(/^wss:/,"https:"),key,secret);
 try{
 if(b.action==="end"){const {data:changed,error:ce}=await admin.from(table).update({status:"cancelled"}).eq("id",r.id).eq("status","accepted").select("id");if(ce||!changed?.length)return reply({error:"Call already closed."},409);await service.deleteRoom(name).catch(()=>{});return reply({ended:true})}
 const rooms=await service.listRooms([name]);if(!rooms.length)await service.createRoom({name,maxParticipants:2,emptyTimeout:120,departureTimeout:30});
 const token=new AccessToken(key,secret,{identity:user.id,name:r.requester_id===user.id?r.requester_name:r.companion_name,ttl:"2m"});token.addGrant({roomJoin:true,room:name,canPublish:true,canSubscribe:true,canPublishData:false});
 return reply({url,token:await token.toJwt(),minutes:r.minutes});
 }catch(e){console.error("companion call service error",e?.name);return reply({error:"Call service unavailable. Try again."},503)}
}
