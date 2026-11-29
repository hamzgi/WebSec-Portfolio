import "server-only";

export type PublicRepository = {
  id: number; name: string; fullName: string; url: string; description: string;
  language: string; defaultBranch: string; stars: number; pushedAt: Date | undefined;
};

export function githubUsername(): string {
  const value = (process.env.GITHUB_USERNAME || "hamzgi").trim();
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(value)) throw new Error("Invalid GitHub username configuration");
  return value;
}

export function parseRepository(value: unknown, username: string): PublicRepository | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const owner = v.owner as Record<string, unknown> | undefined;
  if (v.private !== false || typeof v.id !== "number" || !Number.isSafeInteger(v.id) || v.id <= 0 ||
      typeof v.name !== "string" || !/^[a-z\d._-]{1,100}$/i.test(v.name) ||
      typeof owner?.login !== "string" || owner.login.toLowerCase() !== username.toLowerCase()) return null;
  const pushed = typeof v.pushed_at === "string" ? new Date(v.pushed_at) : undefined;
  return {
    id: v.id, name: v.name, fullName: `${owner.login}/${v.name}`,
    url: `https://github.com/${encodeURIComponent(owner.login)}/${encodeURIComponent(v.name)}`,
    description: typeof v.description === "string" ? v.description.slice(0, 500) : "",
    language: typeof v.language === "string" ? v.language.slice(0, 100) : "",
    defaultBranch: typeof v.default_branch === "string" ? v.default_branch.slice(0, 256) : "",
    stars: typeof v.stargazers_count === "number" && Number.isSafeInteger(v.stargazers_count) && v.stargazers_count >= 0 ? v.stargazers_count : 0,
    pushedAt: pushed && !Number.isNaN(pushed.getTime()) ? pushed : undefined,
  };
}

export async function listPublicRepositories(): Promise<{ repos: PublicRepository[]; truncated: boolean }> {
  const username = githubUsername();
  const repos: PublicRepository[] = [];
  let truncated = false;
  for (let page = 1; page <= 5; page++) {
    const url = `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&per_page=100&page=${page}`;
    const token = process.env.GITHUB_READ_TOKEN?.trim();
    const response = await fetch(url, {
      cache: "no-store", signal: AbortSignal.timeout(6000),
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "WebSec-Portfolio", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
    if (!response.ok) throw new Error(response.status === 403 || response.status === 429 ? "github_rate_limit" : "github_unavailable");
    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error("github_invalid_response");
    for (const item of data) { const repo = parseRepository(item, username); if (repo) repos.push(repo); }
    if (data.length < 100) break;
    if (page === 5) truncated = true;
  }
  return { repos, truncated };
}
