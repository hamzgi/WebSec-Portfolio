import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import mongoose from "mongoose";

const testUri = process.env.TEST_MONGODB_URI;
const appUrl = process.env.TEST_APP_URL;

test("anonymous requests cannot read drafts or invoke admin mutations", { skip: !testUri || !appUrl }, async () => {
  assert.equal(testUri, "mongodb://127.0.0.1:27099/websec_test");
  assert.equal(appUrl, "http://localhost:3128");
  await mongoose.connect(testUri!);
  const projects = mongoose.connection.db!.collection("projects");
  const marker = `SECURITY_DRAFT_${Date.now()}`;
  const slug = `security-draft-${Date.now()}`;
  const draft = await projects.insertOne({ title: marker, slug, status: "draft", sortOrder: 0 });
  try {
    const home = await fetch(`${appUrl}/`);
    assert.equal(home.status, 200);
    assert.ok(!(await home.text()).includes(marker), "draft must not appear in the HTML or serialized data");
    assert.equal((await fetch(`${appUrl}/projects/${slug}`)).status, 404);

    for (const path of ["/admin", "/admin/github"]) {
      const response: Response = await fetch(`${appUrl}${path}`, { redirect: "manual" });
      assert.ok(response.status >= 300 && response.status < 400);
      assert.match(response.headers.get("location") || "", /\/admin\/login/);
    }

    const manifest = JSON.parse(await readFile(".next/server/server-reference-manifest.json", "utf8"));
    const actions = Object.entries(manifest.node as Record<string, { workers: Record<string, unknown> }>)
      .flatMap(([id, { workers }]) => Object.keys(workers)
        .filter((worker) => worker === "app/admin/page" || worker === "app/admin/github/page")
        .map((worker) => ({ id, path: worker === "app/admin/page" ? "/admin" : "/admin/github" })));
    assert.ok(actions.filter((action) => action.path === "/admin").length >= 3);
    assert.ok(actions.some((action) => action.path === "/admin/github"));
    for (const action of actions) {
      const response = await fetch(`${appUrl}${action.path}`, {
        method: "POST", redirect: "manual", body: "[]",
        headers: { "Content-Type": "application/json", "Next-Action": action.id, Origin: appUrl! },
      });
      const redirect = response.headers.get("x-action-redirect") || response.headers.get("location") || "";
      assert.match(redirect, /\/admin\/login/, `unauthenticated action on ${action.path} must redirect to login`);
    }
    assert.equal((await projects.findOne({ _id: draft.insertedId }))?.title, marker);
  } finally {
    await projects.deleteOne({ _id: draft.insertedId });
    await mongoose.disconnect();
  }
});

test("responses include security headers", { skip: !appUrl }, async () => {
  assert.equal(appUrl, "http://localhost:3128");
  const response = await fetch(`${appUrl}/`);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.match(response.headers.get("content-security-policy") || "", /frame-ancestors 'none'/);
  assert.equal(response.headers.get("x-powered-by"), null);
});
