import { createAdminClient } from "@/lib/supabase-admin";
import {hasOrganizationMentorAccess} from "@/lib/virtus-org-entitlement.mjs";
import { resolveConsumerAccess, consumerTrialProfileFields } from "@/lib/virtus-consumer-access.mjs";
import { accountUsageIds } from "@/lib/virtus-registered-trial-server.mjs";
import { createClient } from "@/lib/supabase-server";
import crypto from "crypto";
import {
  getDailyMessageLimit,
  getSingleChatMemoryLimit,
  getDefaultPlanStatusForPlan,
  isTrialGuestPlan,
  DEFAULT_VIRTUS_PLAN,
  DEFAULT_VIRTUS_PLAN_STATUS,
} from "@/data/virtus-plan-policy";
function getTrialGuestCookieValue(cookieHeader) {
  const targetName = "virtus_trial_device_id=";

  return (
    String(cookieHeader || "")
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(targetName))
      ?.slice(targetName.length) || ""
  );
}

function buildTrialGuestCookie(guestId) {
  const secureFlag = process.env.NODE_ENV === "production" ? "; Secure" : "";

  return `virtus_trial_device_id=${encodeURIComponent(
    guestId
  )}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly${secureFlag}`;
}


async function resolveVirtusUserId(guestId, cookieHeader = "") {
  const supabase = await createClient();
  const adminSupabase = createAdminClient();

  // Expire only the requesting guest below, never the full table on a chat request.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (!error && user?.id) {
  const { data: profile } = await adminSupabase
    .from("profiles")
    .select(consumerTrialProfileFields("plan, plan_status, trial_started_at, trial_ends_at"))
    .eq("id", user.id)
    .single();

  const organizationMentorActive = await hasOrganizationMentorAccess({userId:user.id,userClient:supabase,adminClient:adminSupabase});
  const effective = resolveConsumerAccess(profile, organizationMentorActive);
  const usageIds = await accountUsageIds(adminSupabase, user.id, effective);

  return {
    userId: user.id,
    isGuest: false,
    usageIds,
    accountTrialState: effective.accountTrialState,
    plan: effective.plan,
    planStatus: effective.planStatus,
    trialStartedAt: profile?.trial_started_at ?? null,
    trialEndsAt: profile?.trial_ends_at ?? null,
    trialGuestCookie: null,
  };
}

  const cookieGuestId = (() => {
    try {
      return decodeURIComponent(getTrialGuestCookieValue(cookieHeader));
    } catch {
      return getTrialGuestCookieValue(cookieHeader);
    }
  })();

  const normalizedGuestId = cookieGuestId || guestId;

  if (!normalizedGuestId) {
    return {
      userId: null,
      isGuest: true,
      plan: "guest",
      planStatus: "inactive",
      trialStartedAt: null,
      trialEndsAt: null,
      trialGuestCookie: null,
    };
  }

  const trialGuestCookie = buildTrialGuestCookie(normalizedGuestId);

  let { data: guestRow } = await adminSupabase
    .from("guest_access")
  .select("guest_id, plan, plan_status, trial_started_at, trial_ends_at")
  .eq("guest_id", normalizedGuestId)
  .maybeSingle();
  if (!guestRow) {
    return {
      userId: null,
      isGuest: true,
      plan: "guest",
      planStatus: "inactive",
      trialStartedAt: null,
      trialEndsAt: null,
      trialGuestCookie: null,
    };
  }

const now = Date.now();
const guestTrialEndsAt = guestRow?.trial_ends_at
  ? new Date(guestRow.trial_ends_at).getTime()
  : null;

if (
  isTrialGuestPlan(guestRow?.plan) &&
  guestRow.plan_status !== "expired" &&
  guestTrialEndsAt &&
  guestTrialEndsAt <= now
) {
  const expiredTrialGuestRow = {
    plan: "trial_guest",
    plan_status: "expired",
  };

  await adminSupabase
    .from("guest_access")
    .update(expiredTrialGuestRow)
    .eq("guest_id", normalizedGuestId)
    .eq("plan", guestRow.plan)
    .eq("trial_ends_at", guestRow.trial_ends_at)
    .neq("plan_status", "expired");

  guestRow = {
    ...guestRow,
    ...expiredTrialGuestRow,
  };
}
return {
  userId: `guest-${normalizedGuestId}`,
  isGuest: true,
  plan: guestRow?.plan ?? "trial_guest",
  planStatus:
    guestRow?.plan_status ??
    (isTrialGuestPlan(guestRow?.plan)
      ? getDefaultPlanStatusForPlan("trial_guest")
      : DEFAULT_VIRTUS_PLAN_STATUS),
  trialStartedAt: guestRow?.trial_started_at ?? null,
  trialEndsAt: guestRow?.trial_ends_at ?? null,
  trialGuestCookie,
};
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { guestId, chatId } = body;

    if (!chatId) {
      return Response.json({ error: "Missing chatId" }, { status: 400 });
    }

    const {
      userId,
      isGuest,
      plan,
      planStatus,
      trialStartedAt,
      trialEndsAt,
      trialGuestCookie,
      usageIds,
      accountTrialState,
    } = await resolveVirtusUserId(guestId, req.headers.get("cookie") || "");

    if (!userId) {
      return Response.json({
        conversations: [],
        access: {
          plan,
          planStatus,
          trialStartedAt,
          trialEndsAt,
          dailyMessageLimit: 0,
          dailyMessagesUsed: 0,
        },
      });
    }
    const supabase = createAdminClient();
    const effectiveChatId = chatId;

    const { data, error } = await supabase
      .from("conversations")
      .select("role, content, created_at")
      .eq("user_id", userId)
      .eq("chat_id", effectiveChatId)
      .order("created_at", { ascending: true });

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }
    const singleChatConversationLimit = getSingleChatMemoryLimit(plan);
const dailyMessageLimit = getDailyMessageLimit(plan);
const hasSingleChatConversationMemory =
  singleChatConversationLimit === null || singleChatConversationLimit > 0;
const todayStart = new Date();
todayStart.setHours(0, 0, 0, 0);


const tomorrowStart = new Date(todayStart);
tomorrowStart.setDate(tomorrowStart.getDate() + 1);

const { count: todayUserMessageCount } = await supabase
  .from("conversations")
  .select("*", { count: "exact", head: true })
  .in("user_id", usageIds || [userId])
  .eq("role", "user")
  .gte("created_at", todayStart.toISOString())
  .lt("created_at", tomorrowStart.toISOString());

const dailyMessagesUsed = todayUserMessageCount ?? 0;
const conversationRows = hasSingleChatConversationMemory
  ? singleChatConversationLimit === null
    ? data || []
    : (data || []).slice(-singleChatConversationLimit)
  : [];

const conversation = conversationRows.map((item) => ({
  role: item.role,
  text: item.content,
  createdAt: item.created_at,
}));
    return Response.json(
  {
    conversation,
    access: {
      plan,
      planStatus,
      accountTrialState,
      trialStartedAt,
      trialEndsAt,
      dailyMessageLimit,
      dailyMessagesUsed,
    },
  },
  {
    headers: trialGuestCookie ? { "Set-Cookie": trialGuestCookie } : {},
  }
);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
export async function DELETE(req) {
  try {
    const body = await req.json();
    const { guestId, chatId } = body;

    if (!chatId) {
      return Response.json({ error: "Missing chatId" }, { status: 400 });
    }

    const { userId } = await resolveVirtusUserId(guestId);
    const supabase = createAdminClient();

    const { error } = await supabase
      .from("chat_sessions")
      .update({ hidden_from_sidebar: true })
      .eq("user_id", userId)
      .eq("id", chatId);

    if (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}



