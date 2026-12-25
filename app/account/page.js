import { consumerTrialProfileFields } from "@/lib/virtus-consumer-access.mjs";
import VirtusInteriorHeader from "../components/VirtusInteriorHeader";
import Link from "next/link";
import { isAdminUser } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import BillingPortalButton from "./BillingPortalButton";
import CancelSubscription from "./CancelSubscription";
import LogoutButton from "./LogoutButton";
import ProfileNameEditor from "./ProfileNameEditor";
import ProfilePhotoEditor from "./ProfilePhotoEditor";
import ProfileAvatar from "./ProfileAvatar";

import DevelopmentWorkspace from "./DevelopmentWorkspace";
import CognitivePatternsWorkspace from "./CognitivePatternsWorkspace";
import CoachingHistory from "./CoachingHistory";
import UniversalDevelopmentDashboard from "./UniversalDevelopmentDashboard";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { resolveEffectivePlan } from "@/lib/virtus-effective-plan.mjs";
import {
  getPlanLabel,
  getDailyMessageLimit,
} from "@/data/virtus-plan-policy";

function SettingsRow({ label, value, href = null, danger = false }) {
  const content = (
    <div
      className={`virtus-settings-row flex items-center justify-between rounded-2xl border px-4 py-4 shadow-sm backdrop-blur-sm transition ${
        danger
          ? "border-red-900/40 bg-red-950/20 text-red-200 hover:bg-red-950/30"
          : "virtus-theme-card border-sky-900/25 shadow-sky-950/10 hover:border-sky-800/40"
      }`}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium virtus-theme-title">{label}</p>
        {value ? (
          <p className="mt-1 text-xs virtus-theme-muted">{value}</p>
        ) : null}
      </div>

      <span className="ml-4 text-sky-300/60">&rsaquo;</span>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}

export default async function AccountPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/account");

  let profile = null;

  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select(consumerTrialProfileFields("plan, plan_status, trial_started_at, trial_ends_at, nickname, stripe_customer_id"))
      .eq("id", user.id)
      .maybeSingle();

    profile = data || null;
  }

  const entitlement = await resolveEffectivePlan({
    userId: user.id, userClient: supabase, adminClient: createAdminClient(),
    personalProfile: profile,
  });
  const currentPlan = entitlement.plan;
  const currentPlanStatus = entitlement.planStatus;
  const displayPlan = entitlement.organizationMentorActive ? "Mentor — Provided by your organization" : currentPlan === "premium" ? "Mentor" : currentPlan === "plus" ? "Trainer" : currentPlan === "life_coach" ? "Life Coach" : currentPlan === "trial_guest" ? "3-day trial" : entitlement.accountTrialState === "expired" ? "3-day trial ended" : "No active coaching membership";
  const dailyMessageLimit = currentPlan === "free" ? 0 : getDailyMessageLimit(currentPlan);

  return (
 <main className="virtus-interior min-h-screen virtus-theme-page">
  <div className="virtus-interior-shell">
        <VirtusInteriorHeader title="Account Settings" description="Manage your account, coaching development, preferences, and membership." eyebrow="Your personal development space" />

        {isAdminUser(user) && <div className="virtus-theme-card mb-6 rounded-2xl border border-[#d8bd85]/40 p-5"><p className="font-semibold virtus-theme-title">Administrator tools</p><p className="mt-1 text-sm virtus-theme-muted">Evaluate Life Coach, Trainer and Mentor performance.</p><Link className="mt-3 inline-block rounded-xl border border-[#d8bd85]/60 px-4 py-2 font-medium text-[#d8bd85]" href="/admin/evaluation-lab">Open Evaluation Lab</Link></div>}
        <div className="virtus-account-grid">
          <aside className="virtus-theme-surface virtus-account-sidebar rounded-3xl border border-sky-900/20 p-4 shadow-sm shadow-sky-950/10 backdrop-blur-sm">
            <div className="flex items-center gap-3 virtus-theme-card rounded-2xl border border-sky-900/25 px-4 py-4 shadow-sm shadow-sky-950/10">
<ProfileAvatar fallback={(profile?.nickname || user?.email || "V").charAt(0).toUpperCase()} />

              <div className="min-w-0">
 <p className="truncate text-sm font-medium virtus-theme-title">
                  {profile?.nickname || user?.email?.split("@")[0] || "Virtus User"}
                </p>
                <p className="truncate text-xs virtus-theme-muted">{displayPlan}</p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="virtus-theme-card rounded-2xl border border-sky-900/25 px-4 py-4 shadow-sm shadow-sky-950/10 backdrop-blur-sm">
                <p className="text-sm font-medium virtus-theme-title">Profile</p>
                <p className="mt-1 text-xs virtus-theme-muted">
                  {user?.email || "No active email"}
                </p>
              </div>

              <Link
                href="/upgrade"
               className="flex items-center justify-between virtus-theme-card rounded-2xl border border-sky-900/25 px-4 py-4 shadow-sm shadow-sky-950/10 backdrop-blur-sm transition hover:border-sky-800/40 hover:bg-sky-950/10"
              >
                <div>
                  <p className="text-sm font-medium virtus-theme-title">Coaching plans</p>
                  <p className="mt-1 text-xs virtus-theme-muted">
                    Explore Life Coach, Trainer, and Mentor
                  </p>
                </div>
<span className="text-[#e9c78b]">&rsaquo;</span>
              </Link>

<div className="flex items-center justify-between virtus-theme-card rounded-2xl border border-sky-900/25 px-4 py-4 shadow-sm shadow-sky-950/10 backdrop-blur-sm">
                <div>
                  <p className="text-sm font-medium virtus-theme-title">Settings</p>
                  <p className="mt-1 text-xs virtus-theme-muted">
                    Appearance and account preferences
                  </p>
                </div>
  <span className="text-[#e9c78b]">&#10003;</span>
              </div>

<Link
  href="/"
  className="group flex items-center justify-between virtus-theme-card rounded-2xl border border-sky-900/25 px-4 py-4 shadow-sm shadow-sky-950/10 backdrop-blur-sm transition hover:border-sky-800/40 hover:bg-sky-950/20"
>
  <div>
    <p className="text-sm font-medium virtus-theme-title">Back to chat</p>
    <p className="mt-1 text-xs text-[#e9c78b]">
      Return to Virtus
    </p>
  </div>

  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d8bd85]/50 bg-[#09382f] text-[#e9c78b] transition group-hover:bg-[#165840]">
    &rsaquo;
  </span>
</Link>
            </div>
          </aside>

<section className="virtus-theme-surface virtus-interior-panel virtus-account-section rounded-3xl border border-sky-900/20 p-6 shadow-sm shadow-sky-950/10 backdrop-blur-sm">
<h2 className="font-serif text-2xl font-normal virtus-theme-title">Settings</h2>
            <p className="mt-2 text-sm virtus-theme-muted">
              Manage your personal development experience, account preferences, and coaching access.
            </p>

            <div className="mt-6">
              <ProfileNameEditor initialName={profile?.nickname || user?.email?.split("@")[0] || ""} />
              <div className="mt-4"><ProfilePhotoEditor /></div>
            </div>

            <div className="mt-6">
              <div id="my-development" className="scroll-mt-8"><DevelopmentWorkspace /></div>
              <CognitivePatternsWorkspace />
              <div className="mt-5"><UniversalDevelopmentDashboard plan={currentPlan} /></div>
              <div className="mt-4"><CoachingHistory displayName={profile?.nickname || user?.email?.split("@")[0] || "The client"} /></div>
            </div>

            <div className="mt-6 space-y-3">
              <SettingsRow
                label="Email"
                value={user?.email || "Not signed in"}
              />

              <SettingsRow
                label="Current plan"
                value={displayPlan}
                href="/upgrade"
              />

              <BillingPortalButton hasStripeCustomer={Boolean(profile?.stripe_customer_id)} currentPlan={displayPlan} />
              <CancelSubscription hasStripeCustomer={Boolean(profile?.stripe_customer_id)} />

              <SettingsRow
                label="Plan status"
                value={currentPlan === "trial_guest" ? "Trial active • Ends " + new Date(profile.trial_ends_at).toLocaleString("en", {timeZone:"UTC", dateStyle:"medium", timeStyle:"short"}) + " UTC" : currentPlan === "free" ? "No paid membership" : currentPlanStatus}
              />

              <SettingsRow
                label="Daily message limit"
                value={currentPlan === "free" ? "See trial access" : `${dailyMessageLimit ?? "Unlimited"}`}
              />

              <SettingsRow
                label="User ID"
                value={user?.id || "No active user"}
              />

                                          <SettingsRow
                label="Personalization"
                value="Preferences, memory, and response style"
                href="/account/personalization"
              />

              <SettingsRow
                label="Help"
                value="Support and guidance area"
                href="/support"
              />

                        <LogoutButton />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
