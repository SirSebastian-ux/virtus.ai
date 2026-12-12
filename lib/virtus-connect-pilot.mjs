const ID = /^acct_[A-Za-z0-9]+$/;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const TEST_PATH = "/companion/connect-test";

export function getPilotConfig(env) {
  if (env.VERCEL_ENV === "production" || env.VIRTUS_CONNECT_TEST_ENABLED !== "1") return null;
  if (!/^(?:rk|sk)_test_[A-Za-z0-9_]+$/.test(env.VIRTUS_CONNECT_TEST_KEY ?? "")) return null;
  const users = new Set((env.VIRTUS_CONNECT_TEST_USERS ?? "").split(",").map(s=>s.trim()).filter(s=>UUID.test(s)));
  const countries = new Set((env.VIRTUS_CONNECT_TEST_COUNTRIES ?? "").split(",").map(s=>s.trim().toUpperCase()).filter(s=>/^[A-Z]{2}$/.test(s)));
  try {
    const url = new URL(env.VIRTUS_CONNECT_TEST_ORIGIN);
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    if (!(url.protocol === "https:" || (url.protocol === "http:" && ["localhost","127.0.0.1"].includes(url.hostname)))) return null;
    return users.size && countries.size ? {users,countries,origin:url.origin,key:env.VIRTUS_CONNECT_TEST_KEY} : null;
  } catch { return null; }
}

export function isPilotUser(user, config) {
  return Boolean(user?.email && user.email_confirmed_at && !user.is_anonymous && config?.users.has(user.id));
}
export class PilotError extends Error {
  constructor(message, status) { super(message); this.status=status; }
}

export function makePilot({core, store, config, now=Date.now, callbackPath=TEST_PATH, accountKeyPrefix="virtus-connect-pilot-", accountsWritable=true}) {
  async function status(userId) {
    const row=await store.find(userId);
    if (!row) return {state:"not_started",country:null};
    if (!row.stripe_account_id) return {state:"incomplete",country:row.country};
    const a=await core.accounts.retrieve(row.stripe_account_id,{include:["configuration.recipient","requirements"]});
    if (a.id!==row.stripe_account_id) throw new Error("Unexpected Stripe account");
    const transfer=a.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status;
    const state=a.closed?"unavailable":transfer==="active"?"transfer_enabled":transfer==="pending"?"under_review":"incomplete";
    return {state,country:row.country};
  }

  async function open(user, requestedCountry) {
    if (!accountsWritable) throw new PilotError("Account creation is disabled in this environment.",403);
    if (!isPilotUser(user,config)) throw new PilotError("Not available for this account.",403);
    let row=await store.find(user.id);
    const input=typeof requestedCountry==="string"?requestedCountry.trim().toUpperCase():null;
    const country=row?.country ?? input;
    if (!config.countries.has(country)) throw new PilotError("Choose a country enabled for this host rollout.",400);
    if (row && input && row.country!==input) throw new PilotError("This account already has a different country.",409);
    if (!row) row=await store.reserve(user.id,country,user.email);
    if (row.country!==country) throw new PilotError("This account already has a different country.",409);
    let accountId=row.stripe_account_id;
    if (!accountId) {
      const age=now()-Date.parse(row.created_at);
      if (!Number.isFinite(age) || age>23*3600000) throw new PilotError("Please ask an administrator to reconcile this pending account.",409);
      const a=await core.accounts.create({
        contact_email:row.contact_email,
        identity:{country:row.country.toLowerCase()},
        dashboard:"express",
        defaults:{responsibilities:{fees_collector:"application",losses_collector:"application"}},
        configuration:{recipient:{capabilities:{stripe_balance:{stripe_transfers:{requested:true}}}}}
      },{idempotencyKey:accountKeyPrefix+row.reservation_id});
      if (!ID.test(a.id??"")) throw new Error("Missing Stripe account");
      accountId=a.id;
      await store.bind(user.id,row.reservation_id,accountId);
    }
    if (!ID.test(accountId)) throw new Error("Invalid saved account");
    const returnUrl=new URL(callbackPath,config.origin).href;
    const link=await core.accountLinks.create({
      account:accountId,
      use_case:{type:"account_onboarding",account_onboarding:{
        configurations:["recipient"],refresh_url:returnUrl,return_url:returnUrl,
        collection_options:{fields:"currently_due"}
      }}
    });
    const url=new URL(link.url);
    if (url.protocol!=="https:" || url.hostname!=="connect.stripe.com" || url.username || url.password || url.port) throw new Error("Unexpected hosted URL");
    return {url:url.href};
  }
  return {status,open};
}
