import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { PDFDocument, StandardFonts } from "pdf-lib";

const source=readFileSync(new URL("../app/api/files/upload/route.js",import.meta.url),"utf8");
const extract=runInNewContext(source.slice(source.indexOf("async function extractTextFromFile"),source.indexOf("export async function POST"))+"\nextractTextFromFile",{
  getExtension:(name)=>name.split(".").at(-1),require:createRequire(import.meta.url),Uint8Array,Buffer
});
async function fixture(withText,useObjectStreams){
 const doc=await PDFDocument.create();
 const first=doc.addPage();
 if(withText){
  const font=await doc.embedFont(StandardFonts.Helvetica);
  first.drawText("Fictional CPP report: the example notes compare two reasoning strategies.",{x:30,y:650,size:12,font});
 }else{
  first.drawRectangle({x:40,y:40,width:200,height:200});
 }
 const bytes=(await doc.save({useObjectStreams})).slice();
 return extract({bytes:bytes.buffer,fileName:"sample-cpp.pdf",fileType:"application/pdf"});
}
test("upload extracts fictional CPP report text from standard and compressed PDFs",async()=>{
 for(const compressed of [false,true]) assert.match(await fixture(true,compressed),/Fictional CPP report/);
});
test("upload does not invent text for image-only PDFs",async()=>{
 assert.equal((await fixture(false,true)).trim(),"");
 assert.match(source,/Upload a searchable PDF or clear JPG\/PNG images/);
});
