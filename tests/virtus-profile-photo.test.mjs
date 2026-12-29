import test from "node:test";
import assert from "node:assert/strict";
import { prepareProfilePhoto, MAX_PROFILE_PHOTO_SOURCE_BYTES, MAX_PROFILE_PHOTO_UPLOAD_BYTES } from "../lib/virtus-profile-photo.mjs";

test("normal supported photos within the upload limit remain unchanged", async () => {
  for (const type of ["image/jpeg", "image/png", "image/webp"]) {
    const input = new File([new Uint8Array(MAX_PROFILE_PHOTO_UPLOAD_BYTES)], "photo", { type });
    assert.equal(await prepareProfilePhoto(input), input);
  }
});

test("invalid type and too-small images are rejected before processing", async () => {
  await assert.rejects(prepareProfilePhoto(new File(["not an image"], "photo.svg", { type: "image/svg+xml" })), /JPEG, PNG or WebP/);
  await assert.rejects(prepareProfilePhoto(new File(["bad"], "photo.jpg", { type: "image/jpeg" })), /too small or invalid/);
});

test("larger-than-source-limit files are rejected before decoding", async () => {
  const input = new File([new Uint8Array(MAX_PROFILE_PHOTO_SOURCE_BYTES + 1)], "too-big.jpg", { type: "image/jpeg" });
  await assert.rejects(prepareProfilePhoto(input), /25 MB/);
});

function mockBrowser(t, { width = 3500, height = 2800, failDecode = false, blobs = [] } = {}) {
  const sizes = [];
  const released = [];
  const ctx = { drawImage(_image, _x, _y, w, h) { sizes.push([w,h]); } };
  const canvas = { width: 0, height: 0, getContext: () => ctx, toBlob(callback) { callback(blobs.shift() ?? null); } };
  t.mock.method(URL, "createObjectURL", () => "blob:test");
  t.mock.method(URL, "revokeObjectURL", (url) => released.push(url));
  const originalImage = globalThis.Image, originalDocument = globalThis.document;
  globalThis.Image = class {
    naturalWidth = width;
    naturalHeight = height;
    set src(_) { queueMicrotask(() => failDecode ? this.onerror() : this.onload()); }
  };
  globalThis.document = { createElement: () => canvas };
  t.after(() => { globalThis.Image = originalImage; globalThis.document = originalDocument; });
  return { sizes, released, canvas };
}

test("oversized JPEG is resized, mime-checked, and reduced until safely below 2 MB", async (t) => {
  const { sizes, released, canvas } = mockBrowser(t, {
    blobs: [new Blob([new Uint8Array(2_100_000)], {type:"image/jpeg"}), new Blob([new Uint8Array(470_000)], {type:"image/jpeg"})],
  });
  const original = new File([new Uint8Array(12_000_000)], "camera.jpg", {type:"image/jpeg"});
  const result = await prepareProfilePhoto(original);
  assert.equal(result.type, "image/jpeg");
  assert.equal(result.size, 470_000);
  assert.equal(original.size, 12_000_000);
  assert.deepEqual(sizes, [[1200,960],[960,768]]);
  assert.deepEqual(released, ["blob:test"]);
  assert.equal(canvas.width, 1);
});

test("portrait image retains aspect and browser PNG fallback is accepted with verified type", async (t) => {
  const { sizes } = mockBrowser(t, {width:2800,height:3500, blobs:[new Blob([new Uint8Array(600_000)],{type:"image/png"})]});
  const photo = new File([new Uint8Array(7_000_000)],"portrait.png",{type:"image/png"});
  const result = await prepareProfilePhoto(photo);
  assert.equal(result.type,"image/png");
  assert.equal(result.name,"profile-photo.png");
  assert.deepEqual(sizes,[[960,1200]]);
});

test("decode failure and unsupported encoder output never upload the original", async (t) => {
  const { released } = mockBrowser(t,{failDecode:true});
  const photo = new File([new Uint8Array(3_000_000)],"bad.jpg",{type:"image/jpeg"});
  await assert.rejects(prepareProfilePhoto(photo),/could not be opened/);
  assert.deepEqual(released,["blob:test"]);
});

test("unusable canvas output fails with a local error", async (t) => {
  const { released } = mockBrowser(t,{blobs:[new Blob([new Uint8Array(380_000)],{type:"image/svg+xml"})]});
  await assert.rejects(prepareProfilePhoto(new File([new Uint8Array(3_000_000)],"bad.jpg",{type:"image/jpeg"})),/could not be resized enough/);
  assert.deepEqual(released,["blob:test"]);
});

test("oversized decoded dimensions are rejected and source URL is released", async (t) => {
  const { released, sizes } = mockBrowser(t,{width:10000,height:10000});
  await assert.rejects(prepareProfilePhoto(new File([new Uint8Array(3_000_000)],"big.jpg",{type:"image/jpeg"})),/very large dimensions/);
  assert.deepEqual(released,["blob:test"]);
  assert.deepEqual(sizes,[]);
});
