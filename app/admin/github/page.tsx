import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/db";
import { githubUsername, listPublicRepositories, type PublicRepository } from "@/lib/github-repositories";
import { Project } from "@/lib/models";
import { ImportButton } from "./import-button";
import styles from "../panel.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "GitHub 프로젝트 가져오기 | WebSec Portfolio", robots: { index: false, follow: false } };

export default async function GithubProjectsPage() {
  await requireAdmin();
  let repos: PublicRepository[] = [];
  let imported = new Set<number>();
  let truncated = false;
  let error = "";
  let username = "";
  try {
    username = githubUsername();
    await connectToDatabase();
    const [response, projects] = await Promise.all([
      listPublicRepositories(),
      Project.find({ "github.repositoryId": { $exists: true } }).select("github.repositoryId").lean(),
    ]);
    repos = response.repos;
    truncated = response.truncated;
    imported = new Set(projects.map((project) => project.github?.repositoryId).filter((id): id is number => typeof id === "number"));
  } catch (err) {
    error = err instanceof Error && err.message === "github_rate_limit" ? "GitHub 요청 한도에 도달했습니다. 잠시 후 다시 시도해 주세요." : "저장소 목록을 불러오지 못했습니다. GitHub와 데이터베이스 연결을 확인해 주세요.";
  }
  return <main className={styles.page}><div className={styles.shell}>
    <header className={styles.adminHeader}><div><Link className={styles.back} href="/admin#project">← 관리자 화면으로 돌아가기</Link><p className={styles.eyebrow}>GITHUB / PUBLIC REPOSITORIES</p><h1>프로젝트 가져오기</h1><p>{username ? `${username} 계정의 공개 저장소` : "공개 저장소"}에서 원하는 프로젝트만 선택하세요.</p></div></header>
    <p className={styles.info}>새로 가져온 프로젝트는 임시저장됩니다. 다시 동기화해도 직접 작성한 이름과 설명, 공개 설정은 유지됩니다. GitHub의 비공개 저장소는 표시되지 않습니다.</p>
    {error && <p role="alert" className={styles.notice}>{error}</p>}
    {truncated && <p className={styles.notice}>최근 공개 저장소 500개까지만 표시합니다.</p>}
    {!error && repos.length === 0 && <p className={styles.notice}>공개 저장소가 없습니다.</p>}
    <div className={styles.repoList}>{repos.map((repo) => <article className={styles.repoCard} key={repo.id}>
      <div><p className={styles.repoName}>{repo.fullName}</p><p>{repo.description || "저장소 설명이 없습니다."}</p><small>{repo.language || "언어 미지정"} · ★ {repo.stars} {imported.has(repo.id) ? "· 가져옴" : ""}</small><p><a href={repo.url} target="_blank" rel="noopener noreferrer">GitHub에서 보기 ↗</a></p></div>
      <ImportButton repositoryId={repo.id} imported={imported.has(repo.id)} />
    </article>)}</div>
  </div></main>;
}
