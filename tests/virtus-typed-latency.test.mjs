import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { consumerTrialProfileFields, resolveConsumerAccess } from "../lib/virtus-consumer-access.mjs";
import { accountUsageIds } from "../lib/virtus-registered-trial-server.mjs";

for (const route of ["chat", "conversations"]) {
  const source = readFileSync(new URL(`../app/api/${route}/route.js`, import.meta.url), "utf8");
  const resolver = source.slice(
    source.indexOf("async function resolveVirtusUserId("),
    source.indexOf("export async function POST("),
  );
  function fixture({ signedIn = false, guest = null } = {}) {
    const writes = [];
    const reads = [];
    const createAdminClient = () => ({
      from(table) {
        const filters = [];
        let update;
        return {
          select() { return this; },
          eq(key, value) { filters.push([key, value]); return this; },
          neq(key, value) { filters.push([`not:${key}`, value]); return this; },
          update(row) { update = row; return this; },
          async single() { reads.push(table); return { data: { plan: "free", plan_status: "active" } }; },
          async maybeSingle() { reads.push(table); return { data: guest }; },
          then(resolve) { writes.push({ table, update, filters }); return Promise.resolve(resolve({ error: null })); },
        };
      },
    });
    const resolve = runInNewContext(resolver + "\nresolveVirtusUserId", {
      createAdminClient,
      consumerTrialProfileFields,
      resolveConsumerAccess,
      accountUsageIds,
      createClient: async () => ({ auth: { getUser: async () => ({ data: { user: signedIn ? { id: "signed-in" } : null } }) } }),
      getTrialGuestCookieValue: () => "",
      buildTrialGuestCookie: (guestId) => guestId,
      hasOrganizationMentorAccess: async () => false,
      isTrialGuestPlan: (plan) => plan === "trial_guest",
      getDefaultPlanStatusForPlan: () => "active",
      DEFAULT_VIRTUS_PLAN: "free",
      DEFAULT_VIRTUS_PLAN_STATUS: "active",
    });
    return { resolve, reads, writes };
  }

  test(`${route}: signed-in and anonymous requests never do guest maintenance`, async () => {
    const signedIn = fixture({ signedIn: true });
    assert.equal((await signedIn.resolve("ignored")).userId, "signed-in");
    assert.deepEqual(signedIn.reads, ["profiles"]);
    assert.equal(signedIn.writes.length, 0);
    const anonymous = fixture();
    assert.equal((await anonymous.resolve(null)).userId, null);
    assert.equal(anonymous.reads.length, 0);
    assert.equal(anonymous.writes.length, 0);
  });

  test(`${route}: active and already expired guests cause no writes`, async () => {
    for (const guest of [
      { plan: "trial_guest", plan_status: "active", trial_ends_at: "2099-03-01T00:00:00Z" },
      { plan: "trial_guest", plan_status: "expired", trial_ends_at: "2001-03-01T00:00:00Z" },
    ]) {
      const mock = fixture({ guest });
      assert.equal((await mock.resolve("test-guest")).planStatus, guest.plan_status);
      assert.equal(mock.writes.length, 0);
    }
  });

  test(`${route}: elapsed trials expire only the current, unchanged record`, async () => {
    const trialEndsAt = "2001-03-01T00:00:00Z";
    const mock = fixture({ guest: { plan: "trial_guest", plan_status: "active", trial_ends_at: trialEndsAt } });
    const result = await mock.resolve("test-guest");
    assert.equal(result.planStatus, "expired");
    assert.equal(mock.writes.length, 1);
    assert.equal(mock.writes[0].table, "guest_access");
    assert.equal(mock.writes[0].update.plan_status, "expired");
    assert.deepEqual(mock.writes[0].filters, [
      ["guest_id", "test-guest"], ["plan", "trial_guest"], ["trial_ends_at", trialEndsAt], ["not:plan_status", "expired"],
    ]);
  });
}
