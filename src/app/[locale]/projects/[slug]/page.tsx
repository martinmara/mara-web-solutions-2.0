import Link from "next/link";
import { notFound } from "next/navigation";
import { locales, projects, type Locale } from "@/lib/content";
import { getPublicProject, getPublicProjects } from "@/lib/public-catalog";
import { SiteHeader } from "@/components/site-header";
import { ProjectPreview } from "@/components/project-preview";
import { PageTransition, Reveal } from "@/components/animated";

export function generateStaticParams() {
  return locales.flatMap((locale) => projects.map((project) => ({ locale, slug: project.slug })));
}

export default async function ProjectPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  const language = locale as Locale;
  const project = await getPublicProject(slug, language);
  const projectIndex = (await getPublicProjects(language)).findIndex((item) => item.slug === slug);
  if (!project) notFound();
  const text = language === "al"
    ? { eyebrow: "RAST STUDIMOR", scope: "Përmbledhja e projektit", note: "Pamja është koncept vizual, jo screenshot i website-it të publikuar. Hapni faqen live për të parë përvojën aktuale.", live: "Hap website-in live", discuss: "Diskutoni një projekt të ngjashëm", tech: "Teknologjitë e publikuara", home: "Kthehu në krye" }
    : language === "it"
    ? { eyebrow: "CASO STUDIO", scope: "Panoramica del progetto", note: "La visualizzazione è un concept, non uno screenshot del sito pubblicato. Apri il sito live per vedere l’esperienza attuale.", live: "Apri il sito live", discuss: "Parliamo di un progetto simile", tech: "Tecnologie indicate", home: "Torna alla home" }
    : { eyebrow: "PROJECT CASE STUDY", scope: "Project overview", note: "This is a visual concept, not a screenshot of the live website. Open the live project to inspect its current experience.", live: "Visit the live website", discuss: "Discuss a similar project", tech: "Published technologies", home: "Back to the homepage" };

  return <PageTransition><SiteHeader locale={language} /><main className="case-study-page">
    <section className="case-study-hero"><div className="shell"><div className="eyebrow">{text.eyebrow} / {project.category}</div><h1>{project.name}</h1><p>{project.summary}</p><div className="case-actions"><a className="button" href={project.href} target="_blank" rel="noopener noreferrer">{text.live}<span aria-hidden="true">↗</span></a><Link className="button-outline button-outline-light" href={"/" + language + "#contact"}>{text.discuss}<span aria-hidden="true">↗</span></Link></div></div></section>
    <section className="section section-dark"><div className="shell"><Reveal><ProjectPreview project={project} locale={language} index={Math.max(0, projectIndex)} linked={false} /></Reveal><div className="case-study-note"><span className="signal-dot" />{text.note}</div></div></section>
    <section className="section"><div className="shell case-study-grid"><div><div className="eyebrow">01 / {text.scope}</div><h2>{text.scope}</h2><p className="section-intro">{project.description || project.summary}</p>{project.challenge && <div className="case-detail"><h3>{language === "it" ? "Sfida" : language === "al" ? "SfidA?" : "Challenge"}</h3><p>{project.challenge}</p></div>}{project.solution && <div className="case-detail"><h3>{language === "it" ? "Soluzione" : language === "al" ? "Zgjidhja" : "Approach"}</h3><p>{project.solution}</p></div>}{project.outcome && <div className="case-detail"><h3>{language === "it" ? "Risultato" : language === "al" ? "Rezultati" : "Outcome"}</h3><p>{project.outcome}</p></div>}</div><div className="case-facts"><div><small>{text.tech}</small><b>{project.stack}</b></div><div><small>{language === "al" ? "Kategoria" : language === "it" ? "Categoria" : "Category"}</small><b>{project.category}</b></div><a href={project.href} target="_blank" rel="noopener noreferrer">{text.live}<span aria-hidden="true">↗</span></a></div></div></section>
    <section className="section section-freelance"><div className="shell case-cta"><div><div className="eyebrow">MARA / NEXT STEP</div><h2>{text.discuss}</h2></div><Link className="button button-dark" href={"/" + language + "#contact"}>{text.discuss}<span aria-hidden="true">↗</span></Link></div></section>
  </main><footer className="footer"><div className="shell footer-inner"><p className="copyright">© {new Date().getFullYear()} Mara Web Solutions</p><Link href={"/" + language}>{text.home}</Link></div></footer>
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "CreativeWork", name: project.name, description: project.summary, url: project.href, creator: { "@type": "Organization", name: "Mara Web Solutions", url: process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com" }, keywords: project.stack }) }} />
  </PageTransition>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const project = await getPublicProject(slug, locale);
  return project ? { title: project.name + " | " + project.category, description: project.summary, alternates: { canonical: "/" + locale + "/projects/" + slug, languages: { al: "/al/projects/" + slug, en: "/en/projects/" + slug, it: "/it/projects/" + slug } } } : {};
}
