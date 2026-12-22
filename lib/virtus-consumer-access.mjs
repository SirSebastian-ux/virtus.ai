// Pure policy shared by API and UI; no database writes here.
const PAID = new Set(["life_coach", "plus", "premium"]);
const ACTIVE = new Set(["active", "trialing"]);

export function resolveConsumerAccess(profile, organizationMentorActive = false, now = Date.now()) {
  if (organizationMentorActive) return { plan: "premium", planStatus: "active", source: "organization", accountTrialState: null };
  const plan = profile?.plan ?? "free";
  const status = profile?.plan_status ?? "active";
  if (PAID.has(plan)) {
    const expired = status === "trialing" && profile?.trial_ends_at && Date.parse(profile.trial_ends_at) <= now;
    return ACTIVE.has(status) && !expired
      ? { plan, planStatus: status, source: "personal", accountTrialState: null }
      : { plan: "free", planStatus: expired ? "expired" : status, source: "personal", accountTrialState: null };
  }
  if (plan === "free" && profile?.trial_started_at && profile?.trial_ends_at) {
    const start = Date.parse(profile.trial_started_at);
    const end = Date.parse(profile.trial_ends_at);
    if (profile.registered_trial_activated_at && status === "active" && Number.isFinite(start) && Number.isFinite(end) && start <= now && now < end)
      return { plan: "trial_guest", planStatus: "trialing", source: "registered_trial", accountTrialState: "active" };
    if (Number.isFinite(end) && end <= now) return { plan: "free", planStatus: "expired", source: "personal", accountTrialState: "expired" };
  }
  return { plan: "free", planStatus: status, source: "personal", accountTrialState: "not_started" };
}

export function coachingAccessPresentation(access, authenticated) {
  if (!authenticated) return { label: "Trial Guest", membershipRequired: false, quotaReached: false };
  if (!access) return { label: "Checking access…", membershipRequired: false, quotaReached: false };
  const plan = access.plan;
  const limit = access.dailyMessageLimit;
  const quotaReached = Number.isFinite(limit) && limit > 0 && (access.dailyMessagesUsed ?? 0) >= limit;
  if (plan === "free") {
    const expired = access.accountTrialState === "expired";
    return { label: expired ? "3-day trial ended" : "No active coaching membership", membershipRequired: true, quotaReached: false };
  }
  const label = plan === "trial_guest" ? "3-day trial" : plan === "premium" ? "Mentor" : plan === "plus" ? "Trainer" : plan === "life_coach" ? "Life Coach" : "Checking access…";
  return { label, membershipRequired: false, quotaReached };
}

export function getGuestDeviceId(cookieHeader) {
  const name = "virtus_trial_device_id=";
  const raw = String(cookieHeader || "").split(";").map((part) => part.trim()).find((part) => part.startsWith(name))?.slice(name.length);
  try {
    const value = decodeURIComponent(raw || "");
    return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value) ? value.toLowerCase() : null;
  } catch { return null; }
}

export function consumerTrialProfileFields(existing) {
  return process.env.VIRTUS_REGISTERED_TRIALS_ENABLED === "true"
    ? `${existing},registered_trial_activated_at` : existing;
}
