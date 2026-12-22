import assert from "node:assert/strict";
import test from "node:test";
import { resolveConsumerAccess, coachingAccessPresentation, getGuestDeviceId } from "../lib/virtus-consumer-access.mjs";

const now = Date.parse("2026-12-22T06:00:00Z");
const fresh = { plan: "free", plan_status: "active" };
const open = { ...fresh, registered_trial_activated_at:"2026-12-21T06:00:00Z", trial_started_at:"2026-12-21T06:00:00Z", trial_ends_at:"2026-12-24T06:00:00Z" };

test("A newly verified account without an activated trial is not sold a Mentor label or shown a 0/0 quota error", () => {
  const a = resolveConsumerAccess(fresh, false, now);
  assert.equal(a.accountTrialState,"not_started");
  assert.equal(resolveConsumerAccess({ ...open, registered_trial_activated_at:undefined },false,now).plan,"free");
  assert.equal(a.plan,"free");
  assert.deepEqual(coachingAccessPresentation({ ...a,dailyMessageLimit:0,dailyMessagesUsed:0 }, true),
    { label:"No active coaching membership", membershipRequired:true, quotaReached:false });
  assert.equal(coachingAccessPresentation(null, true).label,"Checking access…");
});

test("Registered trial is not Mentor; account trial label is explicit and the actual positive quota is retained", () => {
  const a = resolveConsumerAccess(open,false,now);
  assert.deepEqual(a,{ plan:"trial_guest", planStatus:"trialing",source:"registered_trial",accountTrialState:"active" });
  assert.equal(coachingAccessPresentation({ ...a, dailyMessageLimit:60,dailyMessagesUsed:59 }, true).label,"3-day trial");
  assert.equal(coachingAccessPresentation({ ...a, dailyMessageLimit:60,dailyMessagesUsed:59 }, true).quotaReached,false);
  assert.equal(coachingAccessPresentation({ ...a, dailyMessageLimit:60,dailyMessagesUsed:60 }, true).quotaReached,true);
});

test("At original end time the registered trial expires instead of restarting", () => {
  const a = resolveConsumerAccess(open,false,Date.parse(open.trial_ends_at));
  assert.equal(a.plan,"free");
  assert.equal(a.accountTrialState,"expired");
  assert.deepEqual(coachingAccessPresentation(a,true), { label:"3-day trial ended", membershipRequired:true, quotaReached:false });
});

test("Stephie-style existing Life Coach, paid Mentor, and sponsored organization precedence stay unchanged", () => {
  assert.equal(resolveConsumerAccess({plan:"life_coach",plan_status:"trialing",trial_ends_at:"2027-01-04T06:00:00Z"},false,now).plan,"life_coach");
  assert.equal(resolveConsumerAccess({ ...open, plan:"premium" },false,now).plan,"premium");
  assert.deepEqual(resolveConsumerAccess(open,true,now),{plan:"premium",planStatus:"active",source:"organization",accountTrialState:null});
  assert.equal(resolveConsumerAccess({plan:"premium",plan_status:"expired"},false,now).plan,"free");
});
test("Guest trial carryover is scoped to a valid server cookie", () => {
  const id = "6f607d5d-7979-46aa-8a08-999a107b19e0";
  assert.equal(getGuestDeviceId(`foo=x; virtus_trial_device_id=${id}`),id);
  assert.equal(getGuestDeviceId("virtus_trial_device_id=%E0%A4%A"),null);
  assert.equal(getGuestDeviceId("virtus_trial_device_id=account-email@gmail.com"),null);
  assert.equal(getGuestDeviceId("guestId=6f607d5d-7979-46aa-8a08-999a107b19e0"),null);
});
