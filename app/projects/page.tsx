import Link from "next/link";
import ProjectCard from "@/app/project-card";
import AnchorMark from "@/app/anchor-mark";
import { getPublicPortfolio } from "@/lib/public-content";

export const dynamic = "force-dynamic";
export const metadata = { title: "Projects | Deep Dive — Portfolio", description: "지금까지 진행한 프로젝트를 살펴보세요." };

export default async function ProjectsPage() {
  const { projects, available, profile } = await getPublicPortfolio();

  return (
    <main className="archive-page">
      <header className="archive-header">
        <Link className="wordmark" href="/" aria-label="첫 화면으로 이동"><AnchorMark /><span>{profile?.displayName || "DEEP DIVE"}</span></Link>
        <Link className="archive-home" href="/#projects">← 포트폴리오로 돌아가기</Link>
      </header>
      <section aria-labelledby="archive-title">
        <div className="archive-intro">
          <div>
            <p className="kicker"><span /> PROJECT ARCHIVE</p>
            <h1 id="archive-title">ALL<br /><em>PROJECTS.</em></h1>
            <p className="archive-description">지금까지 진행한 프로젝트와 문제 해결의 과정을 모았습니다.</p>
          </div>
          <div className="archive-count"><span>PUBLIC PROJECTS</span><strong>{available ? String(projects.length).padStart(2, "0") : "—"}</strong><span>공개 프로젝트</span></div>
        </div>
        <div className="project-grid archive-grid">
          {projects.length ? projects.map((project, index) => <ProjectCard project={project} index={index} key={project.id} />) : <p className="portfolio-empty">{available ? "아직 공개된 프로젝트가 없습니다." : "지금은 프로젝트를 불러올 수 없습니다."}</p>}
        </div>
      </section>
      <footer><Link className="wordmark" href="/"><AnchorMark /><span>{profile?.displayName || "DEEP DIVE"}</span></Link><Link href="/#projects">← 포트폴리오로 돌아가기</Link></footer>
    </main>
  );
}
