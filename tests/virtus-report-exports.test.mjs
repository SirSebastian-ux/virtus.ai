import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { test } from "node:test";
import mammoth from "mammoth";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { exportBlocks } from "../lib/virtus-export-blocks.mjs";

const asModule = (value) => "data:text/javascript;base64," + Buffer.from(value).toString("base64");
const state = asModule(`
  export const state = { uploads: [], plan: "plus", user: {id:"synthetic-user"} };
  const supabase = { auth: { getUser: async () => ({ data: {user: state.user} }) } };
  export const createClient = async () => supabase;
  export const hasOrganizationMentorAccess = async () => false;
  export const createAdminClient = () => ({
    from: (table) => table === "profiles" ? {
      select: () => ({eq: () => ({single: async () => ({ data: { plan: state.plan, plan_status: "active" } })})})
    } : {
      insert: (row) => ({select: () => ({single: async () => ({ data: {id:1, ...row} })})})
    },
    storage: { from: () => ({
      upload: async (_path, bytes) => { state.uploads.push(bytes); return {}; }
    }) }
  });
`);

async function loadRoute(format) {
  let code = await readFile(new URL(`../app/api/files/create-${format}/route.js`, import.meta.url), "utf8");
  code = code.replace(/from "(?:@\/lib\/supabase-admin|@\/lib\/supabase-server|@\/lib\/virtus-org-entitlement\.mjs)"/g, `from "${state}"`)
    .replace('from "@/lib/virtus-export-blocks.mjs"', `from "${new URL("../lib/virtus-export-blocks.mjs", import.meta.url)}"`)
    .replace(/from "(@pdf-lib\/fontkit|pdf-lib|docx)"/g, (_, dependency) => `from "${import.meta.resolve(dependency)}"`);
  return (await import(asModule(code))).POST;
}

const title = "Fictional assessment: José, São, Ștefan, Αλέξης";
const values = ["−3", "≤ 4", "≥ 7", "0.42 ± 0.08", "x² ≠ y₂"];
const content = [
  "## Results",
  "**Score:** −3",
  "Comparisons: ≤ 4 and ≥ 7",
  "Uncertainty: 0.42 ± 0.08",
  "Notation: x² ≠ y₂",
  "",
  "| Measure | Numerically exact result |",
  "| --- | --- |",
  "| José in São Paulo | −3 |",
  "| Ștefan | ≤ 4 |",
  "| Αλέξης | ≥ 7 |",
  "| Range | 0.42 ± 0.08 |",
  "",
  "The figures in this report are invented for testing.",
].join("\n");

function request(body = {}) {
  return new Request("https://example.test/api/files/create", {
    method: "POST",
    headers: {"content-type":"application/json"},
    body: JSON.stringify({ title, content, ...body }),
  });
}

test("export table parser retains escaped pipes and the following paragraph", () => {
  assert.deepEqual(exportBlocks("| A | B |\n| --- | --- |\n| a \\| b | −3 |\nAfter"), [
    { rows: [["A", "B"], ["a | b", "−3"]] }, { line: "After", index: 3 },
  ]);
});

test("actual export routes preserve exact scores, multilingual names and report tables", async () => {
  const {state: mock} = await import(state);
  for (const format of ["pdf", "docx"]) {
    const handler = await loadRoute(format);
    const response = await handler(request());
    const data = await response.json();
    assert.equal(response.status, 200, JSON.stringify(data));
    assert.equal(data.success, true);
    const buffer = mock.uploads.at(-1);
    let extracted;
    if (format === "pdf") {
      extracted = (await pdfParse(new Uint8Array(buffer))).text;
    } else {
      const result = await mammoth.convertToHtml({buffer});
      assert.match(result.value, /<table>/);
      assert.match(result.value, /<t[dh]><p>−3<\/p><\/t[dh]>/);
      extracted = (await mammoth.extractRawText({buffer})).value;
    }
    for (const value of [...values, "José", "São", "Ștefan", "Αλέξης"]) assert.ok(extracted.includes(value), `${format} lost ${value}: ${extracted}`);
    assert.ok(!extracted.includes("| Measure |"), `${format} printed Markdown table syntax`);
    if (process.env.VIRTUS_EXPORT_QA_DIR) await writeFile(`${process.env.VIRTUS_EXPORT_QA_DIR}/virtus-report.${format}`, buffer);
    mock.plan = "free";
    assert.equal((await handler(request())).status, 403);
    mock.plan = "plus";
  }
});

test("PDF declines unsupported glyphs without saving a misleading report", async () => {
  const {state: mock} = await import(state);
  const count = mock.uploads.length;
  const response = await (await loadRoute("pdf"))(request({content:"Result: 漢字 −3"}));
  assert.equal(response.status, 422);
  assert.match((await response.json()).error, /Export to Word/);
  assert.equal(mock.uploads.length, count);
});

test("long reports preserve early and late scores across PDF pages", async () => {
  const {state: mock} = await import(state);
  const scores = Array.from({length: 75}, (_, i) => `| Row ${i + 1} | −${i + 1} |`);
  const response = await (await loadRoute("pdf"))(request({
    content: ["| Entry | Score |", "| --- | --- |", ...scores, "", "Final check: ≥ 7"].join("\n"),
  }));
  assert.equal(response.status, 200, await response.text());
  const extracted = await pdfParse(new Uint8Array(mock.uploads.at(-1)));
  assert.ok(extracted.numpages > 1);
  for (const value of ["−1", "−75", "Final check: ≥ 7"]) assert.ok(extracted.text.includes(value));
});
