import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { pausedVirtusGeneration } from "../lib/virtus-output-formats.mjs";

for (const [format, label] of [["pptx", "PowerPoint creation"], ["image", "Image creation"]]) {
  test(format + " is denied for a direct POST before any provider or DB work", async () => {
    const source = readFileSync(new URL("../app/api/files/create-" + format + "/route.js", import.meta.url), "utf8");
    const entry = source.indexOf("export async function POST");
    assert.ok(entry > 0);
    const post = runInNewContext(source.slice(entry).replace("export async function POST", "async function POST") + "\nPOST", { pausedVirtusGeneration });
    const response = await post({ get headers() { throw Error("Unexpected request/provider work"); } });
    assert.equal(response.status, 410);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.match((await response.json()).error, new RegExp(label + " is unavailable"));
  });
}
test("DOCX, PDF, and the existing upload, paste and history paths remain available", () => {
  assert.equal(pausedVirtusGeneration("docx"), null);
  assert.equal(pausedVirtusGeneration("pdf"), null);
  const home=readFileSync(new URL("../app/HomeClient.js",import.meta.url),"utf8");
  for (const kept of ['onChange={handleFileUpload}', 'onPaste={handleGlobalChatPaste}', 'accept=".txt,.pdf,.docx,.pptx,.png', 'handleCreateDocxFile', 'handleCreatePdfFile', 'item.generatedImage?.id'])
    assert.ok(home.includes(kept), kept);
  for (const removed of ['"/api/files/create-pptx"', '"/api/files/create-image"', 'title="Create PowerPoint file"', 'title="Create image file"'])
    assert.ok(!home.includes(removed), removed);
});
