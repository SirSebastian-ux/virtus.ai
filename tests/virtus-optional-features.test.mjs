import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { VIRTUS_IMAGE_CREATION_ENABLED, VIRTUS_COMPANIONSHIP_NAV_ENABLED } from "../lib/virtus-feature-availability.mjs";
const read=(p)=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("image generation exits before reading or storing a request",async()=>{
 const route=read("app/api/files/create-image/route.js");
 const post=runInNewContext(route.slice(route.indexOf("const MAX_IMAGE_CONTENT_CHARS")).replace("export async function POST","async function POST")+"\nPOST",{Response,VIRTUS_IMAGE_CREATION_ENABLED});
 const r=await post(undefined);
 assert.equal(r.status,410);
 assert.match((await r.json()).error,/still upload images/);
 const pptx=read("app/api/files/create-pptx/route.js");
 const image=runInNewContext(pptx.slice(pptx.indexOf("async function generatePresentationImageData"),pptx.indexOf("async function createPptxBuffer"))+"\ngeneratePresentationImageData",{VIRTUS_IMAGE_CREATION_ENABLED});
 assert.equal(await image({title:"Example",content:"Example"}),null);
});
test("the main chat keeps both file uploads and document exports",()=>{
 const home=read("app/HomeClient.js");
 const route=read("app/api/chat/route.js");
 assert.equal(VIRTUS_IMAGE_CREATION_ENABLED,false);
 assert.match(home,/VIRTUS_IMAGE_CREATION_ENABLED && isImageCreationRequest/);
 assert.match(home,/VIRTUS_IMAGE_CREATION_ENABLED && \(\s*<button\s+type="button"\s+title="Create image file"/);
 assert.match(home,/VIRTUS_IMAGE_CREATION_ENABLED \? \[\["IMAGE"/);
 for(const path of ["upload","create-pdf","create-docx","create-pptx"]) assert.ok(home.includes("/api/files/"+path));
 assert.match(route,/type: "input_image"/);
 assert.match(read("app/api/files/upload/route.js"),/mammoth.extractRawText/);
 assert.match(read("app/api/files/upload/route.js"),/pdfParse\(new Uint8Array/);
});
test("the hidden navigation link does not poll companionship or modify the companion page",()=>{
 assert.equal(VIRTUS_COMPANIONSHIP_NAV_ENABLED,false);
 const nav=read("app/components/LuxurySidebarNav.js");
 assert.match(nav,/if\(!VIRTUS_COMPANIONSHIP_NAV_ENABLED\|\|!accountId\)return/);
 assert.match(nav,/VIRTUS_COMPANIONSHIP_NAV_ENABLED && \(\s*<Link [^>]*href="\/companion"/);
 assert.match(read("app/companion/page.js"),/Feel like talking\?/);
});
