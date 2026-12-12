import Stripe from "stripe";
import {getLiveConfig, verifyLivePlatform} from "../lib/virtus-connect-live.mjs";

// Preview build checks only. Vercel's log must never include a key or account data.
if (process.env.VERCEL_ENV === "preview" && process.env.VIRTUS_CONNECT_LIVE_ENABLED === "1") {
  if (!process.env.VIRTUS_CONNECT_LIVE_KEY) {
    console.log("Virtus Stripe live preflight: not configured; no request sent.");
  } else {
    try {
      const config=getLiveConfig(process.env);
      if(!config || config.writable)throw new Error("Invalid preview-only configuration");
      const stripe=new Stripe(config.key,{maxNetworkRetries:1,timeout:12000});
      await verifyLivePlatform(stripe,config);
      console.log("Virtus Stripe live preflight: verified the expected live account and Connect read access.");
    } catch {
      console.error("Virtus Stripe live preflight failed. Check the approved platform and restricted read permissions.");
      process.exitCode=1;
    }
  }
}
