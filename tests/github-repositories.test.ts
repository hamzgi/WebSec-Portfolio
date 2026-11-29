import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRepository } from "../lib/github-repositories";

const repo = { id: 42, name: "portfolio", private: false, owner: { login: "hamzgi" }, description: "설명", language: "TypeScript", default_branch: "main", stargazers_count: 3, pushed_at: "2026-01-01T00:00:00Z", html_url: "https://example.com/unsafe" };

test("GitHub import accepts only owned public repositories and builds trusted URLs", () => {
  const result = parseRepository(repo, "hamzgi");
  assert.equal(result?.url, "https://github.com/hamzgi/portfolio");
  assert.equal(result?.id, 42);
  assert.equal(parseRepository({ ...repo, private: true }, "hamzgi"), null);
  assert.equal(parseRepository({ ...repo, owner: { login: "other" } }, "hamzgi"), null);
  assert.equal(parseRepository({ ...repo, name: "../private" }, "hamzgi"), null);
  assert.equal(parseRepository({ ...repo, id: -1 }, "hamzgi"), null);
});
