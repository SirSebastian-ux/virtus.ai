import {makePilot} from "./virtus-connect-pilot.mjs";
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const LIVE_PATH="/companion/connect";
export function getLiveConfig(env) {
  if(env.VIRTUS_CONNECT_LIVE_ENABLED!=="1" || !["preview","production"].includes(env.VERCEL_ENV))return null;
  const key=env.VIRTUS_CONNECT_LIVE_KEY ?? "";
  const account=env.VIRTUS_CONNECT_LIVE_ACCOUNT ?? "";
  if(!/^rk_live_[A-Za-z0-9_]+$/.test(key)||!/^acct_[A-Za-z0-9]+$/.test(account))return null;
  const users=new Set((env.VIRTUS_CONNECT_LIVE_USERS??"").split(",").map(s=>s.trim()).filter(s=>UUID.test(s)));
  const countries=new Set((env.VIRTUS_CONNECT_LIVE_COUNTRIES??"").split(",").map(s=>s.trim().toUpperCase()).filter(s=>/^[A-Z]{2}$/.test(s)));
  const writable=env.VERCEL_ENV==="production"&&env.VIRTUS_CONNECT_LIVE_ONBOARDING==="1";
  try {
    const u=new URL(env.VIRTUS_CONNECT_LIVE_ORIGIN);
    if(u.protocol!=="https:"||u.username||u.password||u.port||u.pathname!=="/"||u.search||u.hash)return null;
    if((u.hostname==="virtusaiworld.com")!==(env.VERCEL_ENV==="production"))return null;
    if(!users.size||(writable&&!countries.size))return null;
    return {key,account,users,countries,origin:u.origin,writable};
  } catch {return null;}
}
export async function verifyLivePlatform(stripe,config) {
  const account=await stripe.accounts.retrieve();
  if(account.id!==config.account||account.details_submitted!==true||account.charges_enabled!==true)throw new Error("Unexpected or inactive Stripe platform");
  await stripe.v2.core.accounts.list({limit:1});
  return {state:"live_connection_verified",onboardingEnabled:config.writable};
}
export function makeLiveHostOnboarding(stripe,store,config) {
  return makePilot({
    core:stripe.v2.core,store,config,callbackPath:LIVE_PATH,
    accountKeyPrefix:"virtus-connect-live-host-",accountsWritable:config.writable
  });
}
