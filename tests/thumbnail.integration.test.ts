import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import sharp from "sharp";

const testUri = process.env.TEST_MONGODB_URI;
const appUrl = process.env.TEST_APP_URL;

test("thumbnail endpoint serves published images and blocks draft images anonymously", { skip: !testUri || !appUrl }, async () => {
  assert.equal(testUri, "mongodb://127.0.0.1:27099/websec_test");
  assert.equal(appUrl, "http://localhost:3128");
  await mongoose.connect(testUri!);
  const collection = mongoose.connection.db!.collection("projects");
  const image = await sharp({ create: { width: 8, height: 8, channels: 3, background: "#117799" } }).webp().toBuffer();
  const inserted = await collection.insertOne({ title: "THUMBNAIL_INTEGRATION", slug: "thumbnail-integration-test", status: "published", thumbnail: { data: image, updatedAt: new Date() } });
  try {
    const url = `${appUrl}/api/project-thumbnails/${inserted.insertedId}`;
    let response = await fetch(url);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "image/webp");
    assert.match(response.headers.get("cache-control") || "", /no-store/);
    assert.match(response.headers.get("content-security-policy") || "", /default-src 'none'/);
    await collection.updateOne({ _id: inserted.insertedId }, { $set: { status: "draft" } });
    response = await fetch(url);
    assert.equal(response.status, 404);
  } finally {
    await collection.deleteOne({ _id: inserted.insertedId });
    await mongoose.disconnect();
  }
});
