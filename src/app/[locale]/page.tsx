import Link from "next/link";
import { notFound } from "next/navigation";
import { copy, freelance, locales, projects, services } from "@/lib/content";
import { SiteHeader } from "@/components/site-header";
import { LeadForm } from "@/components/lead-form";

export async function generateMetadata({params}:{params:Promise<{locale:string}>}) {
  const {locale}=await params;
  const titles:any={sq:"Web Design dhe Zhvillim Website në Shqipëri",en:"Website Development & Digital Solutions",it:"Realizzazione Siti Web e Soluzioni Digitali"};
  const desc:any={sq:"Mara Web Solutions krijon website profesionale, ecommerce dhe aplikacione për bizneset në Shqipëri.",en:"Professional website development, ecommerce and custom web applications for ambitious businesses.",it:"Sviluppo di siti web professionali, ecommerce e applicazioni web personalizzate."};
  return {title:titles[locale]||titles.en,description:desc[locale]||desc.en,alternates:{canonical:`/${locale}`,languages:{sq:"/sq",en:"/en",it:"/it"}}};
}
export default async function Home({params}:{params:Promise<{locale:string}>}) {
  const {locale}=await params; if(!locales.includes(locale as any))notFound();
  const c=copy[locale as keyof typeof copy];
  return <>
    <SiteHeader locale={locale}/>
    <main>
      <section className="shell"><div className="hero"><div className="hero-inner"><div className="hero-copy"><div className="eyebrow">{c.eyebrow}</div><h1>{c.headline}</h1><p>{c.intro}</p><div className="hero-actions"><Link className="button" href={`/${locale}#contact`}>{c.primary} ↗</Link><Link className="button-outline" href={`/${locale}#work`}>{c.secondary}</Link></div></div><div className="hero-orbit" aria-hidden="true"/></div></div></section>
      <section className="section shell" id="services"><div className="section-head"><div className="eyebrow">{c.servicesEyebrow}</div><h2>{c.servicesTitle}</h2><p className="section-intro">From a first business website to a tailored digital platform, we focus on clarity, performance and outcomes.</p></div><div className="service-grid">{services.map(s=><Link className="service-card" href={`/${locale}/services/${s.slug}`} key={s.slug}><div className="service-icon">{s.icon==="web"?"⌘":s.icon==="store"?"▣":s.icon==="app"?"◈":"⌕"}</div><h3>{s.title}</h3><p>{s.description}</p><span className="project-link">Explore service ↗</span></Link>)}</div></section>
      <section className="dark-section" id="work"><div className="shell"><div className="section-head"><div className="eyebrow">{c.workEyebrow}</div><h2>{c.workTitle}</h2><p className="section-intro">A selection of real work across ecommerce, healthcare, productivity and automotive services.</p></div><div className="project-grid">{projects.map(p=><article className="project-card" key={p.slug}><div className="project-tag">{p.category}</div><h3>{p.name}</h3><p>{p.summary}</p><Link className="project-link" href={`/${locale}/projects/${p.slug}`}>View project details ↗</Link></article>)}</div></div></section>
      <section className="section freelance-band" id="freelance"><div className="shell"><div className="section-head"><div className="eyebrow">{c.freelanceEyebrow}</div><h2>{c.freelanceTitle}</h2><p className="section-intro">Small, clearly scoped services with transparent starting prices. Final price depends on access, complexity and the exact work required.</p></div><div className="price-grid">{freelance.map(f=><article className="price-card" key={f.title}><h3>{f.title}</h3><div className="price">€{f.price}<small> / from</small></div><p>{f.detail}</p><Link className="button" href={`/${locale}#contact`}>Request this service ↗</Link></article>)}</div><div className="offer-strip"><div><strong>Launch offers are coming soon.</strong><div className="offer-note">Subscribe to hear about selected discounts and useful website tips.</div></div><Link className="button" href={`/${locale}#contact`}>Get in touch ↗</Link></div></div></section>
      <section className="dark-section" id="contact"><div className="shell contact-layout"><div className="contact-copy"><div className="eyebrow">LET'S BUILD SOMETHING USEFUL</div><h2>Have a project in mind?</h2><p>Tell us what you want to achieve. We'll review your requirements and get back to you with the next steps.</p><p>Prefer email? <a href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL||"hello@marawebsolutions.com"}`}>{process.env.NEXT_PUBLIC_CONTACT_EMAIL||"hello@marawebsolutions.com"}</a></p></div><LeadForm locale={locale}/></div></section>
    </main>
    <footer className="footer"><div className="shell footer-inner"><div><b>MARA WEB SOLUTIONS</b><p>{c.footer}</p></div><div className="footer-links"><Link href={`/${locale}#services`}>Services</Link><Link href={`/${locale}#work`}>Projects</Link><Link href={`/${locale}#contact`}>Contact</Link><Link href="/privacy">Privacy</Link></div><p>© {new Date().getFullYear()} Mara Web Solutions</p></div></footer>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"ProfessionalService","name":"Mara Web Solutions","url":process.env.NEXT_PUBLIC_SITE_URL||"https://marawebsolutions.com","description":"Website development, ecommerce and custom digital solutions.","areaServed":["Albania","Italy","Worldwide"],"knowsLanguage":["sq","en","it"]})}}/>
  </>;
}
