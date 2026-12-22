export async function activateRegisteredTrial() {
  try {
    const res = await fetch("/api/auth/registered-trial", { method: "POST", cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function claimLocalGuestAfterAuth() {
  const activated = await activateRegisteredTrial();
  const guestId = localStorage.getItem("virtus_guest_id");
  if (!guestId || !activated) return;
  try {
    const res = await fetch("/api/auth/claim-guest", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ guestId }),
    });
    if (res.ok) for (const key of ["virtus_guest_access", "virtus_guest_recent_chats", "virtus_guest_id", "virtus_chat_id"])
      localStorage.removeItem(key);
  } catch {}
}
