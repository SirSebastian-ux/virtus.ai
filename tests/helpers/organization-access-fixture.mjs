import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext, compileFunction } from "node:vm";
import { resolveConsumerAccess, consumerTrialProfileFields, getGuestDeviceId } from "../../lib/virtus-consumer-access.mjs";
import { accountUsageIds } from "../../lib/virtus-registered-trial-server.mjs";
import { membershipCapabilities } from "../../lib/virtus-membership.mjs";

export const sourceFile = path => readFileSync(new URL("../../" + path, import.meta.url), "utf8");
// Evaluate the real policy in the test's own JS realm; no module-type warning.
const {getPlanPolicy,getDailyMessageLimit,getSingleChatMemoryLimit,getProjectScope}=compileFunction(
  sourceFile("data/virtus-plan-policy.js").replace(/^import[^;]+;\s*$/gm,"").replace(/^export /gm,"")+
  "\nreturn {getPlanPolicy,getDailyMessageLimit,getSingleChatMemoryLimit,getProjectScope};",
  ["membershipCapabilities"]
)(membershipCapabilities);
const userId = "fixture-user";
export const guestId = "6f607d5d-7979-46aa-8a08-999a107b19e0";
export const activeMembership = { user_id: userId, status: "active", organization_id: "fixture-org" };
export const activeFlags = { VIRTUS_ORGANIZATIONS_ENABLED: "true", VIRTUS_ORG_MENTORSHIP_ENABLED: "true" };

// Only in-memory fictional data. The actual production entitlement function performs
// the filtering and RPC decision against this strict, read-only test double.
export function fixture({ profile = { plan: "free", plan_status: "active" }, members = [activeMembership], allowed = true,
  flags = activeFlags, membershipError = false, rpcError = false, signedIn = true } = {}) {
  const reads = [], writes = [], rpcs = [], uploads = [];
  const frozenProfile = Object.freeze({ ...profile });
  const auth = {
    auth: { getUser: async () => ({ data: { user: signedIn ? { id: userId, email: "fixture@example.test" } : null } }) },
    async rpc(name, args) {
      rpcs.push([name, args.p_organization_id]);
      assert.equal(name, "virtus_organization_access");
      return { data: allowed, error: rpcError ? new Error("fictional RPC failure") : null };
    },
  };
  const admin = {
    from(table) {
      const filters = [];
      let change, action;
      const result = () => {
        reads.push([table, [...filters]]);
        if (action) {
          writes.push({ table, action, data: change, filters: [...filters] });
          if (table === "profiles") throw Error("Personal subscription mutation is forbidden in this fixture");
          if (table === "user_files") return { data: { id: "fixture-file", ...change }, error: null };
          return { error: null };
        }
        if (table === "profiles") {
          assert.ok(filters.some(([key, value]) => key === "id" && value === userId));
          return { data: frozenProfile, error: null };
        }
        if (table === "virtus_organization_members") {
          assert.deepEqual(filters, [["user_id", userId], ["status", "active"]]);
          return { data: members.filter(row => filters.every(([key, value]) => row[key] === value)), error: membershipError ? new Error("fictional DB failure") : null };
        }
        if (table === "guest_access" || table === "virtus_registered_trial_guest_claims") return { data: null, error: null };
        if (table === "conversations" || table === "memories") return { data: [], count: 0, error: null };
        throw Error("Unexpected table: " + table);
      };
      return {
        select() { return this; },
        eq(key, value) { filters.push([key, value]); return this; },
        in() { return this; }, gte() { return this; }, lt() { return this; }, order() { return this; },
        limit(n) { assert.equal(n, 25); return this; },
        update(value) { action = "update"; change = value; return this; },
        insert(value) { action = "insert"; change = value; return this; },
        async single() { return result(); },
        async maybeSingle() { return result(); },
        then(resolve, reject) { return Promise.resolve().then(result).then(resolve, reject); },
      };
    },
    storage: {
      from(bucket) {
        assert.equal(bucket, "user-files");
        return { async upload(path, buffer, options) {
          uploads.push({ path, buffer, options });
          return { error: null };
        } };
      },
    },
  };
  const entitlementSource = sourceFile("lib/virtus-org-entitlement.mjs").replace("export async function", "async function");
  const hasOrganizationMentorAccess = runInNewContext(entitlementSource + "\nhasOrganizationMentorAccess", { process: { env: flags } });
  return {
    reads, writes, rpcs, uploads, profile: frozenProfile,
    context: {
      Response, Buffer, fetch: async () => { throw Error("Network must not be used by this test"); }, console: { error() {} }, process: { env: flags },
      createClient: async () => auth, createAdminClient: () => admin,
      hasOrganizationMentorAccess, resolveConsumerAccess, consumerTrialProfileFields, accountUsageIds,
      getGuestDeviceId, getPlanPolicy, getDailyMessageLimit, getSingleChatMemoryLimit, getProjectScope,
    },
    entitlement: () => hasOrganizationMentorAccess({ userId: signedIn ? userId : null, userClient: auth, adminClient: admin }),
  };
}

export function routeFunction(path, name, context) {
  const source = sourceFile(path);
  // Replace static imports only; inject their real implementations wherever used or
  // strict fictional I/O. Never load production credentials or contact providers.
  const code = source.replace(/^import\s+[\s\S]*?;\s*$/gm, "")
    .replace(/^export (?=(?:async )?function |const )/gm, "");
  // Use the same realm for real PDF/DOCX libraries, whose Array/typed-array
  // checks reject VM cross-realm values. I/O remains injected and network blocked.
  const keys=Object.keys(context);
  return compileFunction(code + "\nreturn " + name, keys)(...keys.map(key=>context[key]));
}

export function chatResolver(route, context) {
  const source = sourceFile("app/api/" + route + "/route.js");
  const start = source.indexOf("async function resolveVirtusUserId(");
  const end = source.indexOf("export async function POST(", start);
  assert.ok(start >= 0 && end > start);
  return runInNewContext(source.slice(start, end) + "\nresolveVirtusUserId", context);
}

export function assertNoPersonalWrites(mock) {
  assert.equal(mock.writes.filter(row => row.table === "profiles").length, 0);
}
