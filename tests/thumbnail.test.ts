import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { MAX_THUMBNAIL_UPLOAD, prepareThumbnail, ThumbnailError } from "../lib/thumbnail";
import { thumbnailPath } from "../lib/thumbnail-path";

test("uploaded raster images are resized and re-encoded as WebP without metadata", async () => {
  const input = await sharp({ create: { width: 1500, height: 1000, channels: 3, background: "#2288bb" } }).png().toBuffer();
  const output = await prepareThumbnail(new File([new Uint8Array(input)], "test.png", { type: "image/png" }));
  const metadata = await sharp(output).metadata();
  assert.equal(metadata.format, "webp");
  assert.equal(metadata.width, 1200);
  assert.equal(metadata.exif, undefined);
});

test("invalid, oversized, or unsupported files are rejected", async () => {
  await assert.rejects(prepareThumbnail(new File(["<svg xmlns='http://www.w3.org/2000/svg'/>",], "fake.png", { type: "image/png" })), ThumbnailError);
  await assert.rejects(prepareThumbnail(new File([new Uint8Array(MAX_THUMBNAIL_UPLOAD + 1)], "big.jpg", { type: "image/jpeg" })), ThumbnailError);
  await assert.rejects(prepareThumbnail(new File([], "empty.jpg", { type: "image/jpeg" })), ThumbnailError);
});

test("thumbnail URLs require a valid ID and timestamp", () => {
  assert.equal(thumbnailPath("invalid", new Date()), "");
  assert.equal(thumbnailPath("507f1f77bcf86cd799439011", new Date("2026-01-01T00:00:00.000Z")), "/api/project-thumbnails/507f1f77bcf86cd799439011?v=1767225600000");
});
