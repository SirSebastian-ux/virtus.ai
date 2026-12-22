import {hasOrganizationMentorAccess} from "@/lib/virtus-org-entitlement.mjs";
import { createAdminClient } from "@/lib/supabase-admin";
import { createClient } from "@/lib/supabase-server";
import {
  getDailyMessageLimit,
  getPlanPolicy,
  getProjectScope,
} from "@/data/virtus-plan-policy";

const respond = (value) => Response.json(value, { headers: { "Cache-Control": "private, no-store" } });
import { resolveConsumerAccess, consumerTrialProfileFields } from "@/lib/virtus-consumer-access.mjs";
import { accountUsageIds } from "@/lib/virtus-registered-trial-server.mjs";

export async function GET() {
  try {
    const authSupabase = await createClient();
    const supabase = createAdminClient();

    const {
      data: { user },
      error,
    } = await authSupabase.auth.getUser();

    if (error || !user) {
      return respond({
        isAuthenticated: false,
        user: null,
        access: null,
      });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select(consumerTrialProfileFields("plan, plan_status, trial_started_at, trial_ends_at, nickname"))
      .eq("id", user.id)
      .single();

    const organizationMentorActive = await hasOrganizationMentorAccess({userId:user.id,userClient:authSupabase,adminClient:supabase});
    const effective = resolveConsumerAccess(profile, organizationMentorActive);
    const currentPlan = effective.plan;
    const currentPlanStatus = effective.planStatus;
    const usageIds = await accountUsageIds(supabase, user.id, effective);
    const trialCutoff = process.env.VIRTUS_REGISTERED_TRIAL_CUTOFF;
    const registeredTrialEligible = process.env.VIRTUS_REGISTERED_TRIALS_ENABLED === "true" &&
      Boolean(user.email_confirmed_at) && !user.is_anonymous &&
      Date.parse(user.created_at) >= Date.parse(trialCutoff) &&
      effective.accountTrialState === "not_started" && currentPlan === "free" && currentPlanStatus === "active";

    const dailyMessageLimit = getDailyMessageLimit(currentPlan);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    const { count: todayUserMessageCount } = await supabase
      .from("conversations")
      .select("*", { count: "exact", head: true })
      .in("user_id", usageIds)
      .eq("role", "user")
      .gte("created_at", todayStart.toISOString())
      .lt("created_at", tomorrowStart.toISOString());

    const dailyMessagesUsed = todayUserMessageCount ?? 0;
    const planPolicy = getPlanPolicy(currentPlan);
    const projectScope = getProjectScope(currentPlan);

    return respond({
      isAuthenticated: true,
      user: {
        id: user.id,
        email: user.email,
        nickname: profile?.nickname ?? null,
      },
      access: {
        ...planPolicy,
        projectScope,
        plan: currentPlan,
        organizationMentorActive,
        planSource: effective.source,
        accountTrialState: effective.accountTrialState,
        registeredTrialEligible,
        planStatus: currentPlanStatus,
        trialStartedAt: profile?.trial_started_at ?? null,
        trialEndsAt: profile?.trial_ends_at ?? null,
        dailyMessageLimit,
        dailyMessagesUsed,
      },
    });
  } catch (error) {
    return respond({
      isAuthenticated: false,
      user: null,
      access: null,
    });
  }
}