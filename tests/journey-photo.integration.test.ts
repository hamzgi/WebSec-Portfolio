import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";
import { encode } from "next-auth/jwt";
import mongoose from "mongoose";
import sharp from "sharp";

const uri = process.env.TEST_MONGODB_URI;
const app = process.env.TEST_APP_URL;
const secret = process.env.TEST_AUTH_SECRET;
const adminId = process.env.TEST_ADMIN_GITHUB_ID;

test("admin manages journey photos and only published images are public", { skip: !uri || !app || !secret || !adminId }, async () => {
  assert.equal(uri, "mongodb://127.0.0.1:27099/websec_test");
  assert.equal(app, "http://localhost:3128");
  assert.equal(adminId, "123456");
  assert.equal(secret, "local-integration-test-secret-32-characters");
  const token = await encode({ token: { name: "Test", sub: adminId, githubId: adminId }, secret: secret!, salt: "authjs.session-token" });
  const cookie = `authjs.session-token=${token}`;
  let actionId = "";
  for (const file of await readdir(".next/static/chunks")) {
    if (!file.endsWith(".js")) continue;
    const source = await readFile(`.next/static/chunks/${file}`, "utf8");
    const position = source.indexOf('"saveContent"');
    if (position >= 0) actionId = [...source.slice(Math.max(0, position - 250), position).matchAll(/"([a-f0-9]{40,})"/g)].at(-1)?.[1] || "";
  }
  assert.ok(actionId, "compiled save action must be present");
  await mongoose.connect(uri!);
  const collection = mongoose.connection.db!.collection("journeyphotos");
  const title = `JOURNEY_TEST_${Date.now()}`;
  let id = "";
  const image = async (background: string) => sharp({ create: { width: 12, height: 8, channels: 3, background } }).png().toBuffer();
  const save = async (photoId: string, status: string, data?: Buffer, authenticated = true) => {
    const form = new FormData();
    for (const [key, value] of Object.entries({ kind: "journeyPhoto", id: photoId, title, status, sortOrder: "0" })) form.set(`_1_${key}`, value);
    if (data) form.set("_1_thumbnailFile", new Blob([new Uint8Array(data)], { type: "image/png" }), "photo.png");
    // React's multipart decoder expects the model part after the FormData fields.
    form.set("0", '[{},"$K1"]');
    return fetch(`${app}/admin`, { method: "POST", headers: { "Next-Action": actionId, Origin: app!, ...(authenticated ? { cookie } : {}) }, body: form, redirect: "manual" });
  };
  try {
    let response = await save("new", "draft");
    assert.match(await response.text(), /사진 파일을 선택/);
    response = await save("new", "draft", await image("#2584bd"), false);
    assert.match(response.headers.get("x-action-redirect") || "", /\/admin\/login/);
    assert.equal(await collection.countDocuments({ title }), 0);

    response = await save("new", "draft", await image("#2584bd"));
    assert.match(await response.text(), /저장했습니다/);
    const doc = await collection.findOne({ title });
    assert.ok(doc);
    id = String(doc._id);
    const photoUrl = `${app}/api/journey-photos/${id}`;
    assert.equal((await fetch(photoUrl)).status, 404);
    const adminPhoto = await fetch(photoUrl, { headers: { cookie } });
    assert.equal(adminPhoto.status, 200);
    const originalPhoto = Buffer.from(await adminPhoto.arrayBuffer());
    assert.ok(!(await (await fetch(`${app}/`)).text()).includes(title));

    response = await save(id, "published", await image("#f18469"));
    assert.match(await response.text(), /저장했습니다/);
    const publicPhoto = await fetch(photoUrl);
    assert.equal(publicPhoto.status, 200);
    assert.equal(publicPhoto.headers.get("content-type"), "image/webp");
    assert.notDeepEqual(Buffer.from(await publicPhoto.arrayBuffer()), originalPhoto, "replacing the file changes the stored image");
    assert.match(publicPhoto.headers.get("cache-control") || "", /no-store/);
    assert.match(publicPhoto.headers.get("content-security-policy") || "", /default-src 'none'/);
    assert.ok((await (await fetch(`${app}/`)).text()).includes(title));

    const html = await (await fetch(`${app}/admin`, { headers: { cookie } })).text();
    const deleteForm = [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].map((match) => match[0]).find((form) => form.includes('value="journeyPhoto"') && form.includes(`value="${id}"`) && form.includes("$ACTION_ID_"));
    const deleteAction = deleteForm?.match(/\$ACTION_ID_[a-f0-9]+/)?.[0];
    assert.ok(deleteAction, "delete form must be available for the photo");
    const deletion = new FormData();
    deletion.set(deleteAction!, "");
    deletion.set("kind", "journeyPhoto");
    deletion.set("id", id);
    response = await fetch(`${app}/admin`, { method: "POST", headers: { cookie, Origin: app! }, body: deletion, redirect: "manual" });
    assert.ok(response.status >= 300 && response.status < 400);
    assert.equal(await collection.countDocuments({ title }), 0);
    assert.equal((await fetch(photoUrl)).status, 404);
  } finally {
    await collection.deleteMany({ title });
    await mongoose.disconnect();
  }
});
