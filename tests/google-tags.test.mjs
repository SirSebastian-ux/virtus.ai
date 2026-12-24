import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { googleTagsScript } from "../lib/google-tags.mjs";

function open(href, { referrer = "", native = false } = {}) {
  const scripts = [];
  const location = { set(next) { const u = new URL(next, this.href || href); for (const k of ["href", "origin", "hostname", "pathname", "search", "hash"]) this[k] = u[k]; } };
  location.set(href);
  const history = { pushState(_s, _t, url) { if (url) location.set(url); }, replaceState(_s, _t, url) { if (url) location.set(url); } };
  const document = { referrer, createElement: () => ({}), head: { appendChild: (s) => scripts.push(s.src) } };
  const window = { location, history, addEventListener() {}, Capacitor: { isNativePlatform: () => native } };
  vm.runInNewContext(googleTagsScript, { window, document, URL });
  return { window, history, scripts, disabled: () => window["ga-disable-G-CYTBLTCXGP"] };
}
const site = "https://virtusaiworld.com";
const both = ["GTM-NKN2VN6V", "G-CYTBLTCXGP"].map((id) => "https://www.googletagmanager.com/gtm.js?id=" + id);

test("both Google tags load once on the public site", () => {
  const page = open(site + "/?utm_source=google");
  page.history.pushState(null, "", "/pricing");
  assert.deepEqual(page.scripts, both);
  assert.equal(page.disabled(), false);
});

test("tags do not load on previews, the embedded widget or the native app", () => {
  assert.deepEqual(open("https://virtus-ai.vercel.app/").scripts, []);
  assert.deepEqual(open(site + "/embed/ews").scripts, []);
  assert.deepEqual(open(site + "/", { native: true }).scripts, []);
});

test("tags wait on private URLs and load after the URL is clean", () => {
  for (const path of ["/organizations/accept?token=abc", "/auth/callback?code=abc", "/login?next=%2Forganizations", "/update-password#access_token=abc", "/organizations/employee?organizationId=1&email=a%40b.com"]) {
    const page = open(site + path);
    assert.deepEqual(page.scripts, [], path);
    page.history.replaceState(null, "", "/pricing");
    assert.deepEqual(page.scripts, both, path);
  }
});

test("analytics stays off after a loaded page visits a private URL", () => {
  const page = open(site + "/");
  page.history.pushState(null, "", "/organizations/accept?token=abc");
  page.history.pushState(null, "", "/pricing");
  assert.equal(page.disabled(), true);
});

test("a private query string is removed from an internal referrer", () => {
  const page = open(site + "/organizations/workspace", { referrer: site + "/organizations/accept?token=abc" });
  assert.equal(page.window.dataLayer[0][1].page_referrer, site + "/organizations/accept");
});
