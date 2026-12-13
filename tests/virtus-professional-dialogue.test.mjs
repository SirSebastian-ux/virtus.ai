import test from "node:test";
import assert from "node:assert/strict";
import { classifyVirtusMemoryIntent, getVirtusPublicPlanName, VIRTUS_PROFESSIONAL_CONVERSATION_STANDARD } from "../lib/virtus-professional-dialogue.mjs";

test("Changing from relationship to workplace coaching is not memory deletion", () => {
 const result=classifyVirtusMemoryIntent("forget about the relationship my manager specks down to me all the time");
 assert.equal(result.kind,"topic_shift");
 assert.equal(result.target,"");
});
test("Forget it and never mind are conversation topic changes", () => {
 for(const text of ["forget it, my manager is rude", "Never mind that, I have a new question", "forget about the marriage, I want to discuss work"]) {
  assert.equal(classifyVirtusMemoryIntent(text).kind,"topic_shift");
 }
});
test("Deletion is restricted to explicit saved-memory commands", () => {
 for(const [text,target] of [
  ["Delete memory about my former employer","my former employer"],
  ["Please remove saved memory about my old address.","my old address"],
  ["Forget what you remember about my former project.","my former project"],
  ["remove my old workplace from your saved memories","my old workplace"],
  ["forget saved fact: old project name","old project name"]
 ]) {
  const parsed=classifyVirtusMemoryIntent(text);
  assert.equal(parsed.kind,"delete",text);
  assert.equal(parsed.target,target);
 }
});
test("Ambiguous memory command never deletes anything", () => {
 for(const text of ["Forget memory", "Forget all", "remove from profile", "Forget this manager", "forget about my work problem"]) {
  assert.notEqual(classifyVirtusMemoryIntent(text).kind,"delete",text);
 }
});
test("Customer-facing plans match site names",()=>{
 assert.equal(getVirtusPublicPlanName("premium"),"Mentor");
 assert.equal(getVirtusPublicPlanName("plus"),"Trainer");
 assert.equal(getVirtusPublicPlanName("free"),"Life Coach");
 assert.equal(getVirtusPublicPlanName("trial_guest"),"Trial Guest");
 assert.match(VIRTUS_PROFESSIONAL_CONVERSATION_STANDARD,/highest paid coaching and mentorship tier/);
});

test("native dialogue turns ground a short user answer in the preceding question", async () => {
 const { buildVirtusDialogueInput, VIRTUS_COACHING_CONTINUITY } = await import("../lib/virtus-professional-dialogue.mjs");
 const history = buildVirtusDialogueInput([
   { role: "system", content: "ignored" },
   { role: "user", content: "My manager embarrasses me in meetings." },
   { role: "assistant", content: "What did your manager say in the most recent meeting?" },
 ]);
 assert.deepEqual([...history,{role:"user",content:"He said I hadn't done my homework."}], [
  {role:"user",content:"My manager embarrasses me in meetings."},
  {role:"assistant",content:"What did your manager say in the most recent meeting?"},
  {role:"user",content:"He said I hadn't done my homework."}
 ]);
 assert.match(VIRTUS_COACHING_CONTINUITY,/one specific, open question/);
 assert.match(VIRTUS_COACHING_CONTINUITY,/Do not repeat a question already answered/);
 assert.match(VIRTUS_COACHING_CONTINUITY,/immediate danger or crisis/);
});

test("bounded history retains the end of the latest assistant turn", async () => {
 const { buildVirtusDialogueInput } = await import("../lib/virtus-professional-dialogue.mjs");
 const rows = Array.from({length:40}, (_,i) => ({role:i%2?"assistant":"user", content:"x".repeat(6100)+" What happened?"}));
 const result=buildVirtusDialogueInput(rows);
 assert.ok(result.reduce((n,x)=>n+x.content.length,0)<=20000);
 assert.match(result.at(-1).content,/What happened\?$/);
 assert.deepEqual(buildVirtusDialogueInput([]),[]);
});

test("typed chat passes native turns and retains only authenticated attachments after creating the session", async () => {
 const { readFileSync } = await import("node:fs");
 const source = readFileSync(new URL("../app/api/chat/route.js", import.meta.url), "utf8");
 assert.match(source, /input: \[\s*\.\.\.dialogueInput,\s*\{\s*role: "user"/);
 assert.match(source, /eq\("user_id", userId\)\s*\.in\("id", uploadedFileIds\)/);
 assert.ok(source.indexOf("active_file_id: firstOwnedId") > source.indexOf("hidden_from_sidebar: activeProjectId ? true"));
 assert.match(source, /uploadedFileIds.find\(\(id\) => attachedIds.has\(id\)\)/);
});
