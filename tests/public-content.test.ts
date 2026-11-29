import assert from "node:assert/strict";
import { test } from "node:test";
import { publicHttpUrl } from "../lib/public-content";
import { Profile } from "../lib/models";

test("a new profile is private until explicitly published", () => {
  const profile = new Profile({ displayName: "Test" });
  assert.equal(profile.status, "draft");
});

test("public links reject unsafe protocols and embedded credentials", () => {
  assert.equal(publicHttpUrl("javascript:alert(1)"), "");
  assert.equal(publicHttpUrl("https://user:secret@example.com/"), "");
  assert.equal(publicHttpUrl("https://example.com/path"), "https://example.com/path");
  assert.equal(publicHttpUrl(undefined), "");
});
