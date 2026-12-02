import {timingSafeEqual} from "node:crypto";
import {sweep} from "@/lib/companion-sessions";
export const dynamic="force-dynamic";
export const maxDuration=30;
export async function POST(req){
 const secret=process.env.COMPANION_SWEEP_SECRET;
 const auth=req.headers.get("authorization")||"";
 const expected=secret?"Bearer "+secret:"";
 if(!secret||auth.length!==expected.length||!timingSafeEqual(Buffer.from(auth),Buffer.from(expected)))return Response.json({error:"Unauthorized"},{status:401});
 try{const result=await sweep();return Response.json(result,{status:result.failed?503:200,headers:{"Cache-Control":"no-store"}})}catch(e){console.error("companion sweep failed",e?.name);return Response.json({error:"Session cleanup unavailable"},{status:503})}
}
