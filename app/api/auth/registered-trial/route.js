import { createAdminClient } from "@/lib/supabase-admin";
import { createClient } from "@/lib/supabase-server";
import { hasOrganizationMentorAccess } from "@/lib/virtus-org-entitlement.mjs";
import { getGuestDeviceId } from "@/lib/virtus-consumer-access.mjs";

export async function POST(req) {
  const headers = { "Cache-Control": "private, no-store" };
  const reply = (value, status = 200) => Response.json(value, { headers, status });
  const cutoff = process.env.VIRTUS_REGISTERED_TRIAL_CUTOFF;
  if (process.env.VIRTUS_REGISTERED_TRIALS_ENABLED !== "true" || !cutoff ||
      !Number.isFinite(Date.parse(cutoff)) || Date.parse(cutoff) > Date.now())
    return reply({ activation: "disabled" });
  const origin = req.headers.get("origin");
  if (origin !== new URL(req.url).origin) return reply({ error: "Invalid request origin" }, 403);
  try {
    const userClient = await createClient();
    const { data: { user }, error } = await userClient.auth.getUser();
    if (error || !user?.id || user.is_anonymous || !user.email_confirmed_at)
      return reply({ error: "Confirmed account required" }, 401);
    const createdAt = Date.parse(user.created_at);
    if (!Number.isFinite(createdAt) || createdAt < Date.parse(cutoff)) return reply({ activation: "ineligible" });
    const adminClient = createAdminClient();
    if (await hasOrganizationMentorAccess({ userId: user.id, userClient, adminClient }))
      return reply({ activation: "unchanged" });
    const { data, error: activationError } = await adminClient.rpc("virtus_activate_registered_trial", {
      p_user_id: user.id, p_guest_id: getGuestDeviceId(req.headers.get("cookie")),
      p_rollout_cutoff: new Date(cutoff).toISOString(),
    });
    if (activationError) return reply({ error: "Trial status could not be verified" }, 503);
    return reply({ activation: data });
  } catch {
    return reply({ error: "Trial status could not be verified" }, 503);
  }
}
