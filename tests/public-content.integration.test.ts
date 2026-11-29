import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { getPublicPortfolio } from "../lib/public-content";

// This fixed loopback URI is reserved for the disposable Docker test database.
const testUri = process.env.TEST_MONGODB_URI;
test("public query excludes drafts and legacy profiles without a publication state", { skip: !testUri }, async () => {
  assert.equal(testUri, "mongodb://127.0.0.1:27099/websec_test");
  process.env.MONGODB_URI = testUri;
  await mongoose.connect(testUri!);
  const db = mongoose.connection.db!;
  const profiles = db.collection("profiles");
  const projects = db.collection("projects");
  const profile = await profiles.insertOne({ key: "primary", displayName: "PRIVATE_PROFILE", email: "private@example.test" });
  const project = await projects.insertMany([
    { title: "PUBLIC_PROJECT", slug: "integration-public", status: "published", sortOrder: 0, featured: true },
    { title: "PRIVATE_PROJECT", slug: "integration-private", status: "draft", sortOrder: 0 },
  ]);
  try {
    const first = await getPublicPortfolio();
    assert.equal(first.available, true);
    assert.equal(first.profile, null);
    assert.ok(first.projects.some((item) => item.title === "PUBLIC_PROJECT"));
    assert.ok(!first.projects.some((item) => item.title === "PRIVATE_PROJECT"));
    await profiles.updateOne({ _id: profile.insertedId }, { $set: { status: "published" } });
    const published = await getPublicPortfolio();
    assert.equal(published.profile?.displayName, "PRIVATE_PROFILE");
    assert.equal(published.profile?.email, "private@example.test");
    await profiles.updateOne({ _id: profile.insertedId }, { $set: { status: "draft" } });
    assert.equal((await getPublicPortfolio()).profile, null);
  } finally {
    await profiles.deleteOne({ _id: profile.insertedId });
    await projects.deleteMany({ _id: { $in: Object.values(project.insertedIds) } });
    await mongoose.disconnect();
  }
});
