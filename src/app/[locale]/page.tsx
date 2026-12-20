import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { copy, freelance, locales, projects, services } from "@/lib/content";
import { SiteHeader } from "@/components/site-header";
import { LeadForm } from "@/components/lead-form";

const processSteps = [
  ["Understand the goal", "We define the audience, the job the site needs to do, and what success should look like."],
  ["Shape the experience", "We map the important journeys, then design a clear interface around them."],
  ["Build with care", "We develop, review and refine the product across real devices and screen sizes."],
  ["Launch and improve", "We prepare a considered handover and a practical path for future improvements."],
];
const insights = [
  ["Start with one clear customer action", "A page works harder when its main next step is easy to understand and easy to reach."],
  ["Use evidence in every project story", "Real screenshots, verified details and honest outcomes help people judge the work for themselves."],
  ["Keep the first release focused", "A useful first version gives a team room to learn before adding more features and complexity."],
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const titles: Record<string, string> = { sq: "Web Design dhe Zhvillim Website në Shqipëri", en: "Website Development and Digital Solutions", it: "Realizzazione Siti Web e Soluzioni Digitali" };
  const descriptions: Record<string, string> = { sq: "Mara Web Solutions krijon website profesionale, ecommerce dhe aplikacione për bizneset në Shqipëri.", en: "Professional website development, ecommerce and custom web applications for ambitious businesses.", it: "Sviluppo di siti web professionali, ecommerce e applicazioni web personalizzate." };
  const valid = locales.includes(locale as (typeof locales)[number]);
  return { title: titles[locale] || titles.en, description: descriptions[locale] || descriptions.en, alternates: { canonical: "/" + (valid ? locale : "en"), languages: { sq: "/sq", en: "/en", it: "/it" } } };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.includes(locale as (typeof locales)[number])) notFound();
  const c = copy[locale as keyof typeof copy];
  const priceLocale = locale === "sq" ? "sq-AL" : locale === "it" ? "it-IT" : "en-IE";
  const money = new Intl.NumberFormat(priceLocale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

  return <>
    <SiteHeader locale={locale} />
    <main>
      <section className="hero-shell" aria-labelledby="hero-title">
        <div className="shell hero-layout">
          <div className="hero-copy">
            <div className="eyebrow"><span className="signal-dot" />{c.eyebrow}</div>
            <h1 id="hero-title">{c.headline}</h1>
            <p className="hero-intro">{c.intro}</p>
            <div className="hero-actions">
              <Link className="button" href={"/" + locale + "#contact"}>{c.primary}<span aria-hidden="true">↗</span></Link>
              <Link className="button-outline" href={"/" + locale + "#work"}>{c.secondary}<span aria-hidden="true">↓</span></Link>
            </div>
            <p className="hero-footnote"><span />Strategy, design and development in one considered process.</p>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="visual-grid" />
            <div className="visual-topline"><span>PROJECT SYSTEM / 01</span><span className="visual-live"><i /> READY TO SHAPE</span></div>
            <div className="visual-center"><div className="visual-orbit visual-orbit-one" /><div className="visual-orbit visual-orbit-two" /><div className="visual-core"><span /></div><i className="visual-node node-one" /><i className="visual-node node-two" /><i className="visual-node node-three" /></div>
            <div className="visual-bottom"><div><span>FROM IDEA</span><b>TO USEFUL DIGITAL PRODUCT</b></div><div className="visual-stages"><span>01 / PLAN</span><span>02 / DESIGN</span><span>03 / BUILD</span></div></div>
            <span className="visual-side-label">MARA / DIGITAL SYSTEMS</span>
          </div>
        </div>
        <div className="shell hero-service-line"><span>Websites</span><i /><span>Ecommerce</span><i /><span>Custom platforms</span><i /><span>Automation</span></div>
      </section>

      <section className="section section-paper" id="services" aria-labelledby="services-title">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow">WHAT WE DO / 01—06</div><h2 id="services-title">{c.servicesTitle}</h2></div><p className="section-intro">Strategy, interface design and engineering come together to make digital work clearer for your customers and your team.</p></div>
          <div className="services-grid">
            {services.map((service, i) => <Link className="service-card" href={"/" + locale + "/services/" + service.slug} key={service.slug}>
              <div className="card-meta"><span>CAPABILITY</span><span>{String(i + 1).padStart(2, "0")}</span></div><div className="service-mark" aria-hidden="true"><span>{String(i + 1).padStart(2, "0")}</span><i /></div><h3>{service.title}</h3><p>{service.description}</p><span className="card-link">Explore service <b aria-hidden="true">↗</b></span>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="section section-dark" id="work" aria-labelledby="work-title">
        <div className="shell">
          <div className="section-heading section-heading-dark"><div><div className="eyebrow">{c.workEyebrow} / 04</div><h2 id="work-title">{c.workTitle}</h2></div><p className="section-intro">A selection across ecommerce, healthcare, productivity and automotive services. Project pages stick to the information currently verified.</p></div>
          <div className="projects-grid">
            {projects.map((project, i) => <article className={"project-card project-card-" + (i + 1)} key={project.slug}>
              <Link className="project-preview" href={"/" + locale + "/projects/" + project.slug} aria-label={"View " + project.name + " project details"}><span className="preview-label">PROJECT PROFILE</span><span className="preview-index">{String(i + 1).padStart(2, "0")}</span><span className="preview-category">{project.category}</span><span className="preview-grid-lines" /><span className="preview-link-mark" aria-hidden="true">↗</span></Link>
              <div className="project-card-body"><div className="project-category">{project.category}</div><h3><Link href={"/" + locale + "/projects/" + project.slug}>{project.name}</Link></h3><p>{project.summary}</p><div className="project-card-foot"><span>{project.stack}</span><Link className="text-link" href={"/" + locale + "/projects/" + project.slug}>Project details <b aria-hidden="true">↗</b></Link></div></div>
            </article>)}
          </div>
        </div>
      </section>

      <section className="section section-paper" id="about" aria-labelledby="about-title">
        <div className="shell process-layout">
          <div className="process-intro"><div className="eyebrow">HOW WE WORK / A CLEAR ROUTE FORWARD</div><h2 id="about-title">Good digital work starts with a clear reason to build.</h2><p className="section-intro">We keep the process collaborative and the scope visible, from the first conversation through launch.</p><Link className="button button-dark" href={"/" + locale + "#contact"}>Talk through your project <span aria-hidden="true">↗</span></Link></div>
          <div className="process-list">{processSteps.map(([title, description], i) => <article className="process-step" key={title}><span className="process-number">{String(i + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{description}</p></div><span className="process-arrow" aria-hidden="true">↗</span></article>)}</div>
        </div>
      </section>

      <section className="section section-freelance" id="freelance" aria-labelledby="freelance-title">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow">{c.freelanceEyebrow}</div><h2 id="freelance-title">{c.freelanceTitle}</h2></div><p className="section-intro">Clearly scoped starting points for smaller jobs. We confirm access, deliverables and scope before work begins.</p></div>
          <div className="freelance-grid">{freelance.map((item, i) => <article className="freelance-card" key={item.title}><div className="card-meta"><span>QUICK SERVICE</span><span>{String(i + 1).padStart(2, "0")}</span></div><h3>{item.title}</h3><p>{item.detail}</p><div className="freelance-price"><span>{money.format(item.price)}</span><small>starting price</small></div><Link className="freelance-action" href={"/" + locale + "#contact"}>Ask about this service <b aria-hidden="true">↗</b></Link></article>)}</div>
          <p className="pricing-note">Prices are starting points for the scope shown. Hosting, paid plugins, content production and work beyond the agreed scope are quoted separately.</p>
          <div className="offer-strip"><div><span className="eyebrow">OFFERS / WHEN ACTIVE</span><strong>Useful offers, clearly explained.</strong><p>Promotions will appear here when a real campaign is available.</p></div><Link className="button button-dark" href={"/" + locale + "#contact"}>Ask about current availability <span aria-hidden="true">↗</span></Link></div>
        </div>
      </section>

      <section className="section section-insights" id="insights" aria-labelledby="insights-title">
        <div className="shell"><div className="section-heading section-heading-dark"><div><div className="eyebrow">NOTES FOR BETTER DIGITAL WORK</div><h2 id="insights-title">A few useful principles.</h2></div><p className="section-intro">Practical thinking for teams planning a website, a new workflow or their next product improvement.</p></div>
          <div className="insights-grid">{insights.map(([title, description], i) => <article className="insight-card" key={title}><span>NOTE / {String(i + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
        </div>
      </section>

      <section className="section section-contact" id="contact" aria-labelledby="contact-title">
        <div className="shell contact-layout"><div className="contact-copy"><div className="eyebrow">START A CONVERSATION / NO OBLIGATION</div><h2 id="contact-title">Have a project in mind?</h2><p>Tell us what you want to achieve. We will review the requirements and get back to you with useful next steps.</p><p className="contact-email">Prefer email? <a href={"mailto:" + (process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@marawebsolutions.com")}>{process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@marawebsolutions.com"}</a></p><div className="contact-promise"><span className="signal-dot" />Your enquiry goes directly to the Mara Web Solutions team.</div></div><LeadForm locale={locale} /></div>
      </section>
    </main>
    <footer className="footer"><div className="shell footer-inner"><div className="footer-brand"><Image src="/branding/mara-logo-original.webp" alt="Mara Web Solutions" width={140} height={112} className="footer-logo" /><p>{c.footer}</p></div><div className="footer-links"><Link href={"/" + locale + "#services"}>Services</Link><Link href={"/" + locale + "#work"}>Projects</Link><Link href={"/" + locale + "#freelance"}>Freelance</Link><Link href={"/" + locale + "#contact"}>Contact</Link></div><p className="copyright">© {new Date().getFullYear()} Mara Web Solutions</p></div></footer>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "ProfessionalService", name: "Mara Web Solutions", url: process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com", description: "Website development, ecommerce and custom digital solutions.", areaServed: ["Albania", "Italy", "Worldwide"], knowsLanguage: ["sq", "en", "it"] }) }} />
  </>;
}
