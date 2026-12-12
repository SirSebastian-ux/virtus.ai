import Stripe from "stripe";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { getPilotConfig, isPilotUser, makePilot, PilotError } from "@/lib/virtus-connect-pilot.mjs";

export const dynamic="force-dynamic";
export const runtime="nodejs";
const table="virtus_connect_sandbox_hosts";
const reply=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
const columns="reservation_id,country,contact_email,stripe_account_id,created_at";

async function context() {
  const config=getPilotConfig(process.env);
  if (!config) return null;
  const db=await createClient();
  const {data,error}=await db.auth.getUser();
  const user=data?.user;
  if (error || !isPilotUser(user,config)) return null;
  const {data:profile,error:profileError}=await db.from("virtus_companion_pilot_profiles").select("user_id").eq("user_id",user.id).eq("profile_type","companion").maybeSingle();
  if (profileError || !profile) return null;
  return {config,user};
}
function build(config) {
  const db=createAdminClient();
  const stripe=new Stripe(config.key,{maxNetworkRetries:1,timeout:12000});
  const store={
    async find(userId) {
      const {data,error}=await db.from(table).select(columns).eq("user_id",userId).maybeSingle();
      if(error)throw new Error("Unable to read sandbox mapping");
      return data;
    },
    async reserve(userId,country,email) {
      const {error}=await db.from(table).upsert({user_id:userId,country,contact_email:email},{onConflict:"user_id",ignoreDuplicates:true});
      if(error)throw new Error("Unable to reserve sandbox mapping");
      const row=await this.find(userId);
      if(!row)throw new Error("Unable to verify sandbox mapping");
      return row;
    },
    async bind(userId,reservation,accountId) {
      const {error}=await db.from(table).update({stripe_account_id:accountId}).eq("user_id",userId).eq("reservation_id",reservation).is("stripe_account_id",null);
      if(error || (await this.find(userId))?.stripe_account_id!==accountId)throw new Error("Unable to bind sandbox account");
    }
  };
  return makePilot({core:stripe.v2.core,store,config});
}
export async function GET() {
  try {
    const ctx=await context();
    if(!ctx)return reply({error:"Stripe sandbox onboarding is not available for this account."},404);
    return reply({...await build(ctx.config).status(ctx.user.id),countries:[...ctx.config.countries].sort()});
  } catch {return reply({error:"Could not check sandbox onboarding. Try again."},502);}
}
export async function POST(req) {
  try {
    const ctx=await context();
    if(!ctx)return reply({error:"Stripe sandbox onboarding is not available for this account."},404);
    if(req.headers.get("origin")!==ctx.config.origin)return reply({error:"Invalid origin."},403);
    if(!(req.headers.get("content-type")??"").startsWith("application/json"))return reply({error:"Invalid request."},415);
    let body;
    try {const raw=await req.text(); if(raw.length>200)return reply({error:"Invalid request."},400); body=JSON.parse(raw);}
    catch {return reply({error:"Invalid request."},400);}
    if(!body || typeof body!=="object" || Array.isArray(body) || Object.keys(body).some(k=>k!=="country"))return reply({error:"Invalid request."},400);
    return reply(await build(ctx.config).open(ctx.user,body.country));
  } catch (e) {
    return e instanceof PilotError ? reply({error:e.message},e.status) : reply({error:"Could not open Stripe sandbox onboarding. Try again."},502);
  }
}
