import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ProjectMarkdown from "../../app/project-markdown";

function render(content: string) {
  return renderToStaticMarkup(createElement(ProjectMarkdown, { content }));
}

test("renders project Markdown, GitHub tables, code and existing line breaks", () => {
  const output = render("## 프로젝트\n\n첫 줄\n둘째 줄\n\n- **역할**\n\n| 기술 | 설명 |\n| --- | --- |\n| JS | 웹 |\n\n```js\nconst n = 1;\n```");
  assert.match(output, /<h2>프로젝트<\/h2>/);
  assert.match(output, /첫 줄<br\s*\/>\s*둘째 줄/);
  assert.match(output, /<strong>역할<\/strong>/);
  assert.match(output, /<table>/);
  assert.match(output, /<pre><code class="language-js">const n = 1;/);
});

test("does not render raw HTML or unsafe link and image URLs", () => {
  const output = render('<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">\n\n[unsafe](javascript:alert%281%29)\n\n![unsafe](javascript:alert%281%29)\n\n[safe](https://example.com)');
  assert.doesNotMatch(output, /<script|onerror=|javascript:/i);
  assert.match(output, /href="https:\/\/example\.com"/);
});
