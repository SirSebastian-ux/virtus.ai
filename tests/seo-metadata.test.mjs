import assert from "node:assert/strict";
import test from "node:test";
import sitemap from "../app/sitemap.js";
import { ownUrlMetadata } from "../lib/site-metadata.mjs";

test("sitemap lists the root with a slash and leaves out login and upgrade", () => {
  const paths = sitemap().map(({ url }) => new URL(url).pathname);
  assert.ok(sitemap()[0].url.endsWith("/"));
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(!paths.includes("/login") && !paths.includes("/upgrade"));
});

test("sitemap dates are fixed calendar dates, not the build time", () => {
  for (const { url, lastModified } of sitemap()) {
    assert.match(lastModified, /^\d{4}-\d{2}-\d{2}$/, url);
    assert.ok(new Date(lastModified) <= new Date(), url);
  }
});

test("canonical and og:url name the same page", () => {
  const { alternates, openGraph } = ownUrlMetadata("/pricing");
  assert.equal(alternates.canonical, "/pricing");
  assert.equal(openGraph.url, "/pricing");
});
