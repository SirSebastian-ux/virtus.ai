export async function accountUsageIds(adminClient, userId, access) {
  if (access.source !== "registered_trial") return [userId];
  const { data, error } = await adminClient.from("virtus_registered_trial_guest_claims")
    .select("guest_id").eq("account_id", userId).maybeSingle();
  if (error) throw new Error("Trial usage could not be verified");
  // Counting both identifiers avoids double-counting after guest chats move to the account.
  return data?.guest_id ? [userId, `guest-${data.guest_id}`] : [userId];
}
