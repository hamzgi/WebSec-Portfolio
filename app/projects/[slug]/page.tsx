import Link from "next/link";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { Project } from "@/lib/models";
import { publicHttpUrl } from "@/lib/public-content";
import { thumbnailPath } from "@/lib/thumbnail-path";
import styles from "@/app/admin/panel.module.css";
import ProjectMarkdown from "@/app/project-markdown";

export const dynamic = "force-dynamic";

export default async function ProjectDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160) notFound();
  await connectToDatabase();
  const project = await Project.findOne({ slug, status: "published" }).lean();
  if (!project) notFound();
  const repositoryUrl = publicHttpUrl(project.repositoryUrl);
  const liveUrl = publicHttpUrl(project.liveUrl);
  const thumbnailUrl = thumbnailPath(String(project._id), project.thumbnail?.updatedAt) || publicHttpUrl(project.imageUrl);
  return <main className={`${styles.page} public-project-detail`}><article className={styles.shell}>
    <Link className={styles.back} href="/projects">← 전체 프로젝트 보기</Link>
    <section className={styles.section}>
      <p className={styles.eyebrow}>PROJECT / {project.featured ? "FEATURED" : "PORTFOLIO"}</p>
      <div className={styles.projectDetail}><h1>{project.title}</h1><p className={styles.projectSummary}>{project.summary}</p>
        {thumbnailUrl && <img className={styles.detailThumbnail} src={thumbnailUrl} alt="" referrerPolicy="no-referrer" />}
        {project.technologies?.length > 0 && <ul className={styles.projectTags}>{project.technologies.map((tech, index) => <li key={`${tech}-${index}`}>{tech}</li>)}</ul>}
        {project.description && <ProjectMarkdown content={project.description} className={styles.projectDescription} tableClassName={styles.markdownTable} />}
        <div className={styles.projectLinks}>{repositoryUrl && <a href={repositoryUrl} target="_blank" rel="noopener noreferrer">GitHub 저장소 ↗</a>}{liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer">사이트 방문 ↗</a>}</div>
      </div>
    </section>
  </article></main>;
}
