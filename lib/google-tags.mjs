// Google Analytics 4 and Google Tag Manager for virtusaiworld.com.
// Both IDs belong to one linked Google container, so Google counts each page view once.
export const GOOGLE_TAG_IDS = ["GTM-NKN2VN6V", "G-CYTBLTCXGP"];

// Some page URLs carry invitation tokens, sign-in codes or an employee's email.
// The tags wait until the URL is clean. If a loaded page moves to such a URL,
// analytics stays off until the next full page load, because Google would
// otherwise send the private URL as the referrer of the next page view.
function startGoogleTags(ids) {
  const { location, history } = window;
  if (!/^(www\.)?virtusaiworld\.com$/.test(location.hostname)) return;
  if (location.pathname.startsWith("/embed/")) return;
  if (window.Capacitor?.isNativePlatform?.()) return;

  const privateParam = /[?&#](token|token_hash|access_token|refresh_token|code|email|next|invitationId|organizationId|recordingId)=/i;
  const isPrivateUrl = () =>
    location.pathname.startsWith("/auth/") || privateParam.test(location.search + location.hash);
  let loaded = false;
  let stopped = false;

  function load() {
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    const referrer = document.referrer;
    if (referrer.startsWith(location.origin + "/") && /[?#]/.test(referrer)) {
      window.gtag("set", { page_referrer: referrer.split(/[?#]/)[0] });
    }
    window.gtag("js", new Date());
    for (const id of ids) {
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtm.js?id=" + id;
      document.head.appendChild(script);
    }
  }

  function check() {
    if (isPrivateUrl()) stopped = stopped || loaded;
    else if (!loaded) load();
  }

  for (const id of ids) {
    Object.defineProperty(window, "ga-disable-" + id, { get: () => stopped || isPrivateUrl() });
  }
  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function () {
      const result = original.apply(this, arguments);
      check();
      return result;
    };
  }
  window.addEventListener("popstate", check);
  window.addEventListener("hashchange", check);
  check();
}

export const googleTagsScript = `(${startGoogleTags.toString()})(${JSON.stringify(GOOGLE_TAG_IDS)});`;
