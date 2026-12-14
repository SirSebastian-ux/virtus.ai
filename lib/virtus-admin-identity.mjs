const FALLBACK_ADMIN_EMAILS = ["sebastian@ewellnessolutions.com"];

function getConfiguredAdminEmails() {
  const rawEmails = process.env.VIRTUS_ADMIN_EMAILS || "";

  const configuredEmails = rawEmails
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  return [...new Set([...FALLBACK_ADMIN_EMAILS, ...configuredEmails])];
}

export function isAdminUser(user) {
  const email = String(user?.email || "").trim().toLowerCase();

  if (!email) return false;

  return getConfiguredAdminEmails().includes(email);
}

// The feature stays deployed, but its pages are private while paused.
export function hideCompanionFromPublic(pathname, user) {
  const isCompanionPage = pathname === "/companion" || pathname.startsWith("/companion/");
  return isCompanionPage && (!user || user.is_anonymous || !isAdminUser(user));
}
