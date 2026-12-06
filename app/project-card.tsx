import Link from "next/link";
import type { PublicPortfolio } from "@/lib/public-content";

type Project = PublicPortfolio["projects"][number];

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const number = String(index + 1).padStart(2, "0");
  return (
    <article className={`project-card ${["blue", "aqua", "coral"][index % 3]}`}>
      <div className="card-top"><span>{project.featured ? "FEATURED PROJECT" : "PROJECT"}</span><span>{number}</span></div>
      <div className="project-visual" aria-hidden="true">
        {project.imageUrl ? <img className="project-image" src={project.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <><div className="repo-window">
          <div><i /><i /><i /></div><code>PROJECT / {number}</code><span>EXPLORE THE DETAILS</span>
        </div><div className="buoy" /></>}
      </div>
      <div className="card-copy">
        <h3>{project.title}</h3>
        {project.summary && <p>{project.summary}</p>}
        {project.technologies.length > 0 && <ul aria-label="기술 스택">{project.technologies.map((tag, i) => <li key={`${tag}-${i}`}>{tag}</li>)}</ul>}
      </div>
      <Link href={`/projects/${encodeURIComponent(project.slug)}`} className="case-link" aria-label={`${project.title} 프로젝트 상세 보기`}>CASE STUDY <span aria-hidden="true">+</span></Link>
    </article>
  );
}
