import WhaleScene from "./whale-scene";
import Link from "next/link";
import { getPublicPortfolio } from "@/lib/public-content";
import JourneyGallery from "./journey-gallery";

export const dynamic = "force-dynamic";

function displayUrl(value: string): string {
  try { const url = new URL(value); return `${url.hostname}${url.pathname === "/" ? "" : url.pathname.replace(/\/$/, "")}`; }
  catch { return ""; }
}

function dateLabel(value: string): string { return value ? value.slice(0, 7).replace("-", ".") : ""; }

function Compass() {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r="29" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="m36 12 6 24-6 24-6-24z" fill="currentColor" />
      <path d="m12 36 24 6 24-6-24-6z" fill="currentColor" opacity=".24" />
      <circle cx="36" cy="36" r="3" fill="var(--seafoam)" />
    </svg>
  );
}

function DepthMark() {
  return <span className="depth-mark" aria-hidden="true"><i /><i /><i /></span>;
}

export default async function Home() {
  const data = await getPublicPortfolio();
  const { profile, projects, skills, credentials, timeline, journeyPhotos } = data;
  const name = profile?.displayName || "DEEP DIVE";
  const emptyMessage = data.available ? "아직 공개된 내용이 없습니다." : "지금은 내용을 불러올 수 없습니다.";
  const mapGroups = [
    { key: "activity", title: "활동 이력", label: "JOURNEY", items: timeline.map((entry) => entry.title), href: "#journey" },
    { key: "projects", title: "프로젝트", label: "PROJECTS", items: projects.map((project) => project.title), href: "#projects" },
    { key: "credentials", title: "자격증", label: "CERTIFICATES", items: credentials.map((credential) => credential.name), href: "#about-title" },
    { key: "focus", title: "기술과 관심 분야", label: "FOCUS", items: [...new Set([...skills.map((skill) => skill.name), ...(profile?.interests || [])])], href: "#about-title" },
  ];
  const contactLinks = profile ? [
    ...(profile.email ? [{ label: "EMAIL", href: `mailto:${profile.email}`, value: profile.email, external: false }] : []),
    ...([ ["GITHUB", profile.githubUrl], ["LINKEDIN", profile.linkedInUrl], ["WEBSITE", profile.websiteUrl] ] as const).filter(([, url]) => Boolean(url)).map(([label, url]) => ({ label, href: url, value: displayUrl(url), external: true })),
  ] : [];
  return (
    <main id="top">
      <section className="hero" aria-labelledby="hero-title">
        <header className="topbar">
          <a className="wordmark" href="#top" aria-label="첫 화면으로 이동">
            <DepthMark />
            <span>{name}</span>
          </a>
          <nav aria-label="주요 메뉴">
            <a href="#projects">Projects</a>
            <a href="#about">About</a>
            <a href="#journey">Journey</a>
          </nav>
          <a className="contact-button" href="#contact">CONTACT</a>
        </header>

        <div className="hero-layout">
          <div className="hero-copy">
            <p className="kicker"><span /> NAVY VETERAN · WEB SECURITY · CLOUD NATIVE</p>
            <h1 id="hero-title" className="hero-heading">SECURITY<br /><em>&amp; CLOUD.</em></h1>
            <p className="hero-intro">{profile?.headline || "보안과 기술을 탐구하며 경험을 기록합니다."}</p>
            <a className="solid-button" href="#projects">VIEW PROJECTS</a>
          </div>

          <div className="hero-model" aria-label="마우스를 따라 움직이는 3D 고래 모델">
            <WhaleScene />
            <p className="model-hint">MOVE YOUR CURSOR<br />TO GUIDE THE WHALE</p>
            <div className="model-label label-top">SPECIMEN / 001</div>
            <div className="model-label label-bottom">OCEAN SYSTEMS<br />ONLINE</div>
          </div>

          <aside className="hero-aside" aria-label="포트폴리오 요약">
            <div className="aside-unit compass-unit"><Compass /><span>N 37°<br />E 127°</span></div>
            <div className="aside-unit"><strong>01</strong><span>WEB<br />SECURITY</span></div>
            <div className="aside-unit"><strong>02</strong><span>CONTAINER<br />SYSTEMS</span></div>
            <div className="aside-unit"><strong>03</strong><span>CONTINUOUS<br />LEARNING</span></div>
          </aside>
        </div>

        <div className="hero-foot">
          <p>Built for the open web.<br />Designed with depth.</p>
          <p className="scroll-cue">SCROLL TO EXPLORE <span>↓</span></p>
          <p>SEOUL, KR<br />2026</p>
        </div>
      </section>

      <section className="marquee" aria-label="핵심 관심 분야">
        <div className="marquee-track">
          <span>SECURE BY DESIGN</span><b>✦</b><span>CONTAINERIZED THINKING</span><b>✦</b><span>EXPLORE THE DEPTHS</span><b>✦</b>
          <span>SECURE BY DESIGN</span><b>✦</b><span>CONTAINERIZED THINKING</span><b>✦</b><span>EXPLORE THE DEPTHS</span><b>✦</b>
        </div>
      </section>

      <section className="projects section-grid" id="projects" aria-labelledby="projects-title">
        <div className="section-index">01 / SELECTED PROJECTS</div>
        <div className="section-title-block">
          <p className="kicker"><span /> REPOSITORY LOG</p>
          <h2 id="projects-title">MY<br /><em>PROJECTS.</em></h2>
        </div>
        <aside className="project-summary" aria-label="공개 프로젝트 요약">
          <div className="project-summary-head"><span>PROJECT LOG</span><span aria-hidden="true">✳</span></div>
          <div className="project-summary-counts">
            <div><strong>{data.available ? String(projects.length).padStart(2, "0") : "—"}</strong><span>공개 프로젝트</span></div>
            <div><strong>{data.available ? String(projects.filter((project) => project.featured).length).padStart(2, "0") : "—"}</strong><span>대표 프로젝트</span></div>
          </div>
          <svg className="project-route" viewBox="0 0 300 45" preserveAspectRatio="none" aria-hidden="true"><path d="M4 33 H68 L98 12 H163 L187 25 H296" fill="none" stroke="currentColor" strokeWidth="1" /><circle cx="4" cy="33" r="3" fill="currentColor" /><circle cx="98" cy="12" r="3" fill="currentColor" /><circle cx="187" cy="25" r="3" fill="currentColor" /><circle cx="296" cy="25" r="3" fill="currentColor" /></svg>
          <p>프로젝트에 담긴 고민과 문제 해결의 과정을 소개합니다.</p>
        </aside>

        <div className="project-grid">
          {projects.length === 0 && <p className="portfolio-empty">{emptyMessage}</p>}
          {projects.map((project, index) => (
            <article className={`project-card ${["blue", "aqua", "coral"][index % 3]}`} key={project.id}>
              <div className="card-top"><span>{project.featured ? "FEATURED PROJECT" : "PROJECT"}</span><span>{String(index + 1).padStart(2, "0")}</span></div>
              <div className="project-visual" aria-hidden="true">
                {project.imageUrl ? <img className="project-image" src={project.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <><div className="repo-window">
                  <div><i /><i /><i /></div>
                  <code>PROJECT / {String(index + 1).padStart(2, "0")}</code>
                  <span>EXPLORE THE DETAILS</span>
                </div>
                <div className="buoy" /></>}
              </div>
              <div className="card-copy">
                <h3>{project.title}</h3>
                {project.summary && <p>{project.summary}</p>}
                {project.technologies.length > 0 && <ul aria-label="기술 스택">{project.technologies.map((tag, i) => <li key={`${tag}-${i}`}>{tag}</li>)}</ul>}
              </div>
              <Link href={`/projects/${encodeURIComponent(project.slug)}`} className="case-link">CASE STUDY <span>+</span></Link>
            </article>
          ))}
          {projects.length > 0 && projects.length % 3 !== 0 && (
            <aside className={`project-next${projects.length % 3 === 1 ? " project-next-wide" : ""}`} aria-label="앞으로의 프로젝트">
              <div className="project-next-top"><span>THE NEXT CHAPTER</span><span aria-hidden="true">✳</span></div>
              <div className="project-next-content">
                <div className="project-next-mark" aria-hidden="true"><span>✳</span></div>
                <p className="project-next-label">MORE TO COME</p>
                <h3>MORE<br /><em>TO COME.</em></h3>
                <p className="project-next-copy">앞으로의 프로젝트도<br />이곳에 차곡차곡 기록하겠습니다.</p>
              </div>
              <div className="project-next-bottom"><span>KEEP EXPLORING</span><span aria-hidden="true">↗</span></div>
            </aside>
          )}
        </div>
      </section>

      <section className="about section-grid" id="about" aria-labelledby="about-title">
        <div className="section-index">02 / ABOUT THE DEVELOPER</div>
        <div className="about-art">
          <div className="mindmap" aria-label="나의 경험 마인드맵">
            <div className="mindmap-heading"><span>02 / MY MAP · EXPERIENCES</span><span aria-hidden="true">✳</span></div>
            <svg className="mindmap-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 50 C45 40 37 30 20 24 M50 50 C55 40 63 30 80 24 M50 50 C45 60 37 70 20 76 M50 50 C55 60 63 70 80 76" /><circle cx="20" cy="24" r=".7" /><circle cx="80" cy="24" r=".7" /><circle cx="20" cy="76" r=".7" /><circle cx="80" cy="76" r=".7" /></svg>
            <div className="mindmap-center"><span>MY JOURNEY</span><strong>{name}</strong><i aria-hidden="true">✳</i></div>
            {mapGroups.map((group) => <section className={`mindmap-node mindmap-${group.key}`} key={group.key} aria-label={group.title}>
              <span className="mindmap-label">{group.label}</span>
              <h3>{group.title}</h3>
              {group.items.length ? <ul>{group.items.slice(0, 3).map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul> : <span className="mindmap-empty">{data.available ? "등록된 내용이 없습니다." : "불러올 수 없습니다."}</span>}
              {group.items.length > 3 && <a href={group.href}>+{group.items.length - 3}개 더 보기</a>}
            </section>)}
            <span className="mindmap-foot" aria-hidden="true">MAPPING THE JOURNEY, ONE STEP AT A TIME</span>
          </div>
        </div>
        <div className="about-content">
          <p className="kicker"><span /> PROFILE</p>
          <h2 id="about-title">ABOUT<br /><em>ME.</em></h2>
          <p className="about-copy">{profile?.introduction || emptyMessage}</p>
          <div className="profile-columns">
            <div><h3>STACK</h3><p>{skills.length ? skills.map((skill) => skill.name).join(" · ") : emptyMessage}</p></div>
            <div><h3>INTERESTS</h3><p>{profile?.interests.length ? profile.interests.join(" · ") : emptyMessage}</p></div>
            <div><h3>CERTIFICATES</h3>{credentials.length ? <ul className="credential-list">{credentials.map((credential) => <li key={credential.id}>{credential.credentialUrl ? <a href={credential.credentialUrl} target="_blank" rel="noopener noreferrer">{credential.name} ↗</a> : credential.name}{credential.issuer && <span> · {credential.issuer}</span>}{credential.issuedAt && <span> · {dateLabel(credential.issuedAt)}</span>}</li>)}</ul> : <p>{emptyMessage}</p>}</div>
          </div>
        </div>
      </section>

      <section className="journey" id="journey" aria-labelledby="journey-title">
        <div className="journey-heading">
          <div><p className="kicker"><span /> SHIP&apos;S LOG</p><h2 id="journey-title">MY <em>ACTIVITIES.</em></h2></div>
          <p>참여한 활동과 배움의 과정을 기록했습니다.</p>
        </div>
        <div className={journeyPhotos.length ? "journey-layout has-photos" : "journey-layout"}>
        {timeline.length ? <ol className="timeline">
          {timeline.map((entry) => (
            <li key={entry.id}>
              <div className="timeline-dot" />
              <time dateTime={entry.startDate}>{dateLabel(entry.startDate)}{entry.endDate && ` — ${dateLabel(entry.endDate)}`}</time>
              <h3>{entry.title}</h3>
              {entry.organization && <p className="timeline-org">{entry.organization}</p>}
              {entry.description && <p>{entry.description}</p>}
            </li>
          ))}
        </ol> : <p className="journey-empty">{emptyMessage}</p>}
        <JourneyGallery photos={journeyPhotos} />
        </div>
      </section>

      <section className="contact" id="contact" aria-labelledby="contact-title">
        <div className="contact-orbit" aria-hidden="true"><span>LET&apos;S BUILD · LET&apos;S LEARN · LET&apos;S EXPLORE · </span></div>
        <p className="kicker"><span /> SEND A SIGNAL</p>
        <h2 id="contact-title">LET&apos;S<br /><em>CONNECT.</em></h2>
        <p className="contact-copy">협업, 프로젝트, 또는 좋은 대화를 기다리고 있습니다.</p>
        {contactLinks.length ? <div className="contact-links">{contactLinks.map((link) => <a href={link.href} key={link.label} {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{link.label}<span>{link.value}</span></a>)}</div> : <p className="contact-empty">{emptyMessage}</p>}
      </section>

      <footer>
        <a className="wordmark" href="#top"><DepthMark /><span>{name}</span></a>
        <span>© {new Date().getFullYear()} · MADE WITH CURIOSITY</span>
        <a href="#top">BACK TO SURFACE ↑</a>
      </footer>
    </main>
  );
}
