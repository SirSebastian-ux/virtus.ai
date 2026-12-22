import { hasOrganizationMentorAccess } from "./virtus-org-entitlement.mjs";
import { resolveConsumerAccess } from "./virtus-consumer-access.mjs";

export async function resolveEffectivePlan({ userId, userClient, adminClient, personalPlan = "free", personalProfile = null }) {
  const organizationMentorActive = await hasOrganizationMentorAccess({ userId, userClient, adminClient });
  return {
    ...resolveConsumerAccess(personalProfile || { plan: personalPlan, plan_status: "active" }, organizationMentorActive),
    organizationMentorActive,
  };
}
