import Link from "next/link";

type ProjectLike = { slug: string; name: string; category: string; summary: string; stack: string; href?: string; desktopImage?: string | null; mobileImage?: string | null };

export function ProjectPreview({ project, locale, index, linked = true }: { project: ProjectLike; locale: string; index: number; linked?: boolean }) {
  const concepts = [
    { className: "mockup-shop", eyebrow: "GIFT CARD / ONLINE", title: "A gift for every moment", accent: "Curated digital gifts", items: ["Birthday", "Thank you", "For you"] },
    { className: "mockup-clinic", eyebrow: "DUKA / DENTAL CARE", title: "Care with confidence", accent: "Your smile, our focus", items: ["Services", "Our clinic", "Book a visit"] },
    { className: "mockup-task", eyebrow: "TASK MANAGER / WORKSPACE", title: "Monday overview", accent: "Today · 4 active tasks", items: ["Plan sprint", "Review design", "Send update"] },
    { className: "mockup-auto", eyebrow: "ENO & JORGO / SERVICE", title: "Keep moving forward", accent: "Workshop and vehicle care", items: ["Our services", "Book service", "Get directions"] }
  ];
  const mock = concepts[index % concepts.length];
  if (project.desktopImage) {
    return <Link className={"project-preview project-preview-real " + mock.className} href={"/" + locale + "/projects/" + project.slug} aria-label={"Open the " + project.name + " case study"}><span className="actual-preview-tag">PROJECT SCREENSHOT</span><img className="actual-desktop-image" src={project.desktopImage} alt={project.name + " website screenshot"} loading="lazy" />{project.mobileImage && <div className="actual-mobile-frame"><img src={project.mobileImage} alt={project.name + " mobile website screenshot"} loading="lazy" /></div>}<span className="preview-index">{String(index + 1).padStart(2, "0")}</span><span className="preview-category">{project.category}</span><span className="preview-link-mark" aria-hidden="true">?</span></Link>;
  }
  const content = <>
    <span className="concept-tag">VISUAL CONCEPT · NOT A SITE SCREENSHOT</span>
    <div className="mockup-desktop">
      <div className="mockup-browser"><span /><span /><span /><div className="mockup-url">{project.name.toLowerCase().replaceAll(" ", "")}.preview</div></div>
      <div className="mockup-screen">
        <div className="mockup-nav"><b>{mock.eyebrow.split(" / ")[0]}</b><span>ABOUT</span><span>SERVICES</span><i>CONTACT</i></div>
        <div className="mockup-content"><div className="mockup-copy"><small>{mock.eyebrow}</small><strong>{mock.title}</strong><em>{mock.accent}</em><span className="mockup-button">{mock.items[1]}</span></div><div className="mockup-art" aria-hidden="true"><span /><i /><b /></div></div>
        <div className="mockup-cards">{mock.items.map((item, i) => <div key={item}><b>0{i + 1}</b><span>{item}</span></div>)}</div>
      </div>
    </div>
    <div className="mockup-phone" aria-hidden="true"><div className="phone-speaker" /><div className="phone-screen"><small>{mock.eyebrow.split(" / ")[0]}</small><b>{mock.title}</b><i /><span>{mock.items[0]}</span><span>{mock.items[1]}</span></div></div>
    <span className="preview-index">{String(index + 1).padStart(2, "0")}</span><span className="preview-category">{project.category}</span><span className="preview-link-mark" aria-hidden="true">↗</span>
  </>;
  const className = "project-preview " + mock.className;
  return linked ? <Link className={className} href={"/" + locale + "/projects/" + project.slug} aria-label={"Open the " + project.name + " case study"}>{content}</Link> : <div className={className}>{content}</div>;
}

export function HeroComposition() {
  return <div className="hero-composition" aria-label="Visual concept of a digital product interface">
    <div className="hero-concept-note"><span className="signal-dot" /> INTERFACE STUDY / NOT A CLIENT SCREENSHOT</div>
    <div className="hero-browser"><div className="hero-browser-bar"><i /><i /><i /><span>mara.digital / product system</span></div>
      <div className="hero-screen"><div className="hero-screen-nav"><b>MS / DIGITAL STUDIO</b><span>WORK</span><span>SERVICES</span><span>CONTACT</span></div>
        <div className="hero-screen-main"><div className="hero-screen-copy"><small>STRATEGY · DESIGN · DEVELOPMENT</small><strong>Built around your next move.</strong><span>Digital systems for teams ready to grow.</span><i>Explore the experience ↗</i></div>
          <div className="hero-interface" aria-hidden="true"><div className="hero-interface-top"><b>OVERVIEW</b><span>•••</span></div><div className="hero-interface-graph"><i /><i /><i /><i /><i /><i /><i /><b /></div><div className="hero-interface-rows"><span /><span /><span /></div></div>
        </div><div className="hero-screen-foot"><span>01 / CLARITY</span><span>02 / CRAFT</span><span>03 / MOMENTUM</span></div>
      </div>
    </div>
    <div className="hero-floating-card"><small>DESIGN SYSTEM / 01</small><b>Purposeful by design.</b><span><i /> Ready for the next step</span></div>
    <div className="hero-side-index">MARA / DIGITAL PRODUCTS</div>
  </div>;
}
