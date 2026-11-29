import Link from "next/link";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { Project } from "@/lib/models";
import styles from "@/app/admin/panel.module.css";

export const dynamic = "force-dynamic";

export default async function ProjectDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160) notFound();
  await connectToDatabase();
  const project = await Project.findOne({ slug, status: "published" }).lean();
  if (!project) notFound();
  return <main className={styles.page}><article className={styles.shell}>
    <Link className={styles.back} href="/#projects">← 포트폴리오로 돌아가기</Link>
    <section className={styles.section}>
      <p className={styles.eyebrow}>PROJECT / {project.featured ? "FEATURED" : "PORTFOLIO"}</p>
      <div className={styles.projectDetail}><h1>{project.title}</h1><p className={styles.projectSummary}>{project.summary}</p>
        {project.technologies?.length > 0 && <ul className={styles.projectTags}>{project.technologies.map((tech, index) => <li key={`${tech}-${index}`}>{tech}</li>)}</ul>}
        {project.description && <div className={styles.projectDescription}>{project.description}</div>}
        <div className={styles.projectLinks}>{project.repositoryUrl && <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub 저장소 ↗</a>}{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">사이트 방문 ↗</a>}</div>
      </div>
    </section>
  </article></main>;
}
