import Stripe from "stripe";
import {createClient} from "@/lib/supabase-server";
import {createAdminClient} from "@/lib/supabase-admin";
import {isPilotUser,PilotError} from "@/lib/virtus-connect-pilot.mjs";
import {getLiveConfig,verifyLivePlatform,makeLiveHostOnboarding} from "@/lib/virtus-connect-live.mjs";

export const dynamic="force-dynamic";
export const runtime="nodejs";
const table="virtus_connect_live_hosts";
const fields="reservation_id,country,contact_email,stripe_account_id,created_at";
const reply=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
const missing=()=>reply({error:"Host onboarding is not available for this account."},404);
async function access(checkHost) {
  const config=getLiveConfig(process.env);
  if(!config)return null;
  const db=await createClient();
  const {data,error}=await db.auth.getUser();
  const user=data?.user;
  if(error||!isPilotUser(user,config))return null;
  if(checkHost && config.writable) {
    const {data:host,error:hostError}=await db.from("virtus_companion_pilot_profiles").select("user_id").eq("user_id",user.id).eq("profile_type","companion").maybeSingle();
    if(hostError||!host)return null;
  }
  return {config,user,stripe:new Stripe(config.key,{maxNetworkRetries:1,timeout:12000})};
}
function mappingStore() {
  const db=createAdminClient();
  return {
    async find(userId){
      const {data,error}=await db.from(table).select(fields).eq("user_id",userId).maybeSingle();
      if(error)throw new Error("Could not read Connect mapping");
      return data;
    },
    async reserve(userId,country,contact_email){
      const {error}=await db.from(table).upsert({user_id:userId,country,contact_email},{onConflict:"user_id",ignoreDuplicates:true});
      if(error)throw new Error("Could not reserve Connect mapping");
      const row=await this.find(userId);
      if(!row)throw new Error("Missing Connect mapping");
      return row;
    },
    async bind(userId,reservation,accountId){
      const {error}=await db.from(table).update({stripe_account_id:accountId}).eq("user_id",userId).eq("reservation_id",reservation).is("stripe_account_id",null);
      if(error||(await this.find(userId))?.stripe_account_id!==accountId)throw new Error("Could not bind Connect account");
    }
  };
}
export async function GET(){
  try{
    const c=await access(true);
    if(!c)return missing();
    const verified=await verifyLivePlatform(c.stripe,c.config);
    if(!c.config.writable)return reply(verified);
    const {state,country}=await makeLiveHostOnboarding(c.stripe,mappingStore(),c.config).status(c.user.id);
    return reply({state,country,onboardingEnabled:true,countries:[...c.config.countries].sort()});
  }catch{return reply({error:"Could not verify Stripe Connect at this time."},502);}
}
export async function POST(req){
  try{
    const c=await access(true);
    if(!c)return missing();
    if(!c.config.writable)return reply({error:"This preview cannot create live Stripe accounts."},403);
    if(req.headers.get("origin")!==c.config.origin)return reply({error:"Invalid origin."},403);
    if(!(req.headers.get("content-type")??"").startsWith("application/json"))return reply({error:"Invalid request."},415);
    let body;
    try{const raw=await req.text();if(raw.length>250)return reply({error:"Invalid request."},400);body=JSON.parse(raw);}
    catch{return reply({error:"Invalid request."},400);}
    if(!body||typeof body!=="object"||Array.isArray(body)||Object.keys(body).some(k=>k!=="country"&&k!=="consent")||body.consent!==true)return reply({error:"Please confirm you want to start live Stripe onboarding."},400);
    await verifyLivePlatform(c.stripe,c.config);
    return reply(await makeLiveHostOnboarding(c.stripe,mappingStore(),c.config).open(c.user,body.country));
  }catch(e){return e instanceof PilotError?reply({error:e.message},e.status):reply({error:"Could not open Stripe host onboarding. Try again."},502);}
}
