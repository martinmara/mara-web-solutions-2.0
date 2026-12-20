import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { copy, locales, type Locale } from "@/lib/content";
import { getActiveCampaign, getPublicCatalog, getPublicProjects } from "@/lib/public-catalog";
import { SiteHeader } from "@/components/site-header";
import { LeadForm } from "@/components/lead-form";
import { ProjectEstimator } from "@/components/project-estimator";
import { ConversionTools } from "@/components/conversion-tools";
import { NewsletterForm } from "@/components/newsletter-form";
import { HeroComposition, ProjectPreview } from "@/components/project-preview";
import { ParallaxVisual, Reveal, StaggerItem } from "@/components/animated";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const language = locales.includes(locale as Locale) ? locale as Locale : "en";
  const titles = { al: "Dizajn dhe zhvillim website nÃ« ShqipÃ«ri", en: "Website development and digital solutions", it: "Sviluppo siti web e soluzioni digitali" };
  const descriptions = {
    al: "Mara Web Solutions projekton dhe zhvillon website, ecommerce dhe zgjidhje digjitale pÃ«r biznese nÃ« ShqipÃ«ri dhe EuropÃ«.",
    en: "Mara Web Solutions designs and develops websites, ecommerce platforms and custom digital solutions for businesses.",
    it: "Mara Web Solutions progetta e sviluppa siti web, ecommerce e soluzioni digitali personalizzate per aziende."
  };
  return {
    title: titles[language], description: descriptions[language],
    alternates: { canonical: "/" + language, languages: { al: "/al", en: "/en", it: "/it" } },
    openGraph: { title: titles[language], description: descriptions[language], locale: language === "al" ? "sq_AL" : language === "it" ? "it_IT" : "en_US", type: "website" }
  };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  const language = locale as Locale;
  const c = copy[language];
  const [catalog, campaign, localizedProjects] = await Promise.all([getPublicCatalog(language), getActiveCampaign(), getPublicProjects(language)]);
  const localizedServices = catalog.main;
  const localizedFreelance = catalog.freelance;
  const priceLocale = language === "al" ? "sq-AL" : language === "it" ? "it-IT" : "en-IE";
  const money = new Intl.NumberFormat(priceLocale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

  return <>
    <SiteHeader locale={language} />
    <main>
      <section className="hero-shell" aria-labelledby="hero-title">
        <div className="shell hero-layout">
          <Reveal className="hero-copy">
            <div className="eyebrow"><span className="signal-dot" />{c.eyebrow}</div>
            <h1 id="hero-title">{c.headline}</h1>
            <p className="hero-intro">{c.intro}</p>
            <div className="hero-actions">
              <Link className="button" href={"/" + language + "#estimate"}>{c.primary}<span aria-hidden="true">â†—</span></Link>
              <Link className="button-outline" href={"/" + language + "#work"}>{c.secondary}<span aria-hidden="true">â†“</span></Link>
            </div>
            <p className="hero-footnote"><span />{language === "al" ? "Strategji, dizajn dhe zhvillim nÃ« njÃ« proces tÃ« qartÃ«." : language === "it" ? "Strategia, design e sviluppo in un percorso condiviso." : "Strategy, design and development in one considered process."}</p>
          </Reveal>
          <ParallaxVisual><HeroComposition /></ParallaxVisual>
        </div>
        <div className="shell hero-service-line"><span>Websites</span><i /><span>Ecommerce</span><i /><span>{language === "al" ? "Platforma tÃ« personalizuara" : language === "it" ? "Piattaforme su misura" : "Custom platforms"}</span><i /><span>{language === "al" ? "Automatizime" : language === "it" ? "Automazioni" : "Automation"}</span></div>
      </section>

      <section className="section section-paper" id="services" aria-labelledby="services-title">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow">{c.servicesEyebrow} / 01â€”06</div><h2 id="services-title">{c.servicesTitle}</h2></div><p className="section-intro">{c.servicesIntro}</p></div>
          <div className="services-grid">
            {localizedServices.map((service, i) => <StaggerItem className="service-animation" index={i} key={service.slug}><Link className="service-card" href={"/" + language + "/services/" + service.slug}>
              <div className="card-meta"><span>{language === "al" ? "AFTÃ‹SI" : language === "it" ? "COMPETENZA" : "CAPABILITY"}</span><span>{String(i + 1).padStart(2, "0")}</span></div>
              <div className="service-mark" aria-hidden="true"><span>{String(i + 1).padStart(2, "0")}</span><i /></div><h3>{service.title}</h3><p>{service.description}</p>
              <span className="card-link">{language === "al" ? "Shiko shÃ«rbimin" : language === "it" ? "Scopri il servizio" : "Explore service"} <b aria-hidden="true">â†—</b></span>
            </Link></StaggerItem>)}
          </div>
        </div>
      </section>

      <section className="section section-dark" id="work" aria-labelledby="work-title">
        <div className="shell">
          <div className="section-heading section-heading-dark"><div><div className="eyebrow">{c.workEyebrow} / 04</div><h2 id="work-title">{c.workTitle}</h2></div><p className="section-intro">{c.workIntro}</p></div>
          <div className="projects-grid">
            {localizedProjects.map((project, i) => <StaggerItem className="project-animation" index={i} key={project.slug}><article className={"project-card project-card-" + (i + 1)}>
              <ProjectPreview project={project} locale={language} index={i} />
              <div className="project-card-body"><div className="project-category">{project.category}</div><h3><Link href={"/" + language + "/projects/" + project.slug}>{project.name}</Link></h3><p>{project.summary}</p><div className="project-card-foot"><span>{project.stack}</span><Link className="text-link" href={"/" + language + "/projects/" + project.slug}>{language === "al" ? "Detajet e projektit" : language === "it" ? "Dettagli del progetto" : "Project details"} <b aria-hidden="true">â†—</b></Link></div></div>
            </article></StaggerItem>)}
          </div>
        </div>
      </section>

      <section className="section section-paper" id="about" aria-labelledby="about-title">
        <div className="shell process-layout">
          <div className="process-intro"><div className="eyebrow">{language === "al" ? "SI PUNOJMÃ‹" : language === "it" ? "IL NOSTRO METODO" : "HOW WE WORK"} / 04</div><h2 id="about-title">{c.aboutTitle}</h2><p className="section-intro">{language === "al" ? "NjÃ« bashkÃ«punim i qartÃ«, nga biseda e parÃ« deri te publikimi." : language === "it" ? "Un percorso collaborativo, dalla prima conversazione al lancio." : "A collaborative process, from the first conversation through launch."}</p><Link className="button button-dark" href={"/" + language + "#contact"}>{c.contact}<span aria-hidden="true">â†—</span></Link></div>
          <div className="process-list">{c.process.map((title, i) => <Reveal key={title} delay={i * 0.07}><article className="process-step"><span className="process-number">{String(i + 1).padStart(2, "0")}</span><div><h3>{title}</h3><p>{c.processDetails[i]}</p></div><span className="process-arrow" aria-hidden="true">â†—</span></article></Reveal>)}</div>
        </div>
      </section>

      <section className="section section-freelance" id="freelance" aria-labelledby="freelance-title">
        <div className="shell">
          <div className="section-heading"><div><div className="eyebrow">{c.freelanceEyebrow}</div><h2 id="freelance-title">{c.freelanceTitle}</h2></div><p className="section-intro">{language === "al" ? "ShÃ«rbime me fushÃ« tÃ« qartÃ«. KonfirmojmÃ« hollÃ«sitÃ«, dorÃ«zimet dhe Ã§mimin para fillimit." : language === "it" ? "Servizi con un ambito chiaro. Confermiamo dettagli, consegne e prezzo prima di iniziare." : "Clearly scoped starting points for smaller jobs. We confirm access, deliverables and scope before work begins."}</p></div>
          <div className="freelance-grid">{localizedFreelance.map((item, i) => <StaggerItem className="freelance-animation" index={i} key={item.slug}><article className="freelance-card"><div className="card-meta"><span>{language === "al" ? "SHÃ‹RBIM I SHPEJTÃ‹" : language === "it" ? "SERVIZIO RAPIDO" : "QUICK SERVICE"}</span><span>{String(i + 1).padStart(2, "0")}</span></div><h3>{language === "al" ? ["Rregullime WordPress", "Personalizim Elementor", "Optimizim shpejtÃ«sie", "Audit SEO", "Migrim WordPress", "Zhvillim landing page"][i] : language === "it" ? ["Correzioni WordPress", "Personalizzazione Elementor", "Ottimizzazione velocitÃ ", "Audit SEO", "Migrazione WordPress", "Sviluppo landing page"][i] : item.title}</h3><p>{language === "al" ? ["NjÃ« problem i pÃ«rcaktuar qartÃ«, diagnostikim dhe rregullim.", "NjÃ« ndryshim i vogÃ«l nÃ« paraqitje, tekst ose stil.", "Kontroll fillestar dhe pÃ«rmirÃ«sime tÃ« dakorduara.", "Kontrolle teknike dhe tÃ« faqeve me listÃ« veprimesh.", "Migrim standard i njÃ« website-i. Hosting-u nuk pÃ«rfshihet.", "Zhvillim responsive i njÃ« faqeje me pÃ«rmbajtjen e dhÃ«nÃ«."][i] : language === "it" ? ["Un problema definito, diagnosi e correzione.", "Una piccola modifica a layout, testo o stile.", "Prima analisi e miglioramenti concordati.", "Controlli tecnici e delle pagine con un elenco di azioni.", "Migrazione standard di un sito. Hosting escluso.", "Realizzazione responsive con contenuti forniti."][i] : item.detail}</p><div className="freelance-price"><span>{money.format(item.priceFrom || 0)}</span><small>{language === "al" ? "nga" : language === "it" ? "da" : "starting price"}</small></div><Link className="freelance-action" href={"/" + language + "/services/" + item.slug}>{language === "al" ? "Shiko shÃ«rbimin" : language === "it" ? "Scopri il servizio" : "View service"} <b aria-hidden="true">â†—</b></Link></article></StaggerItem>)}</div>
          <p className="pricing-note">{language === "al" ? "Ã‡mimet janÃ« pika fillestare pÃ«r fushÃ«n e pÃ«rshkruar. Hosting-u, shtojcat me pagesÃ« dhe kÃ«rkesat shtesÃ« vlerÃ«sohen veÃ§mas." : language === "it" ? "I prezzi sono punti di partenza per lâ€™ambito descritto. Hosting, plugin a pagamento e richieste extra vengono quotati separatamente." : "Prices are starting points for the scope shown. Hosting, paid plugins, content production and work beyond the agreed scope are quoted separately."}</p>
          <div className="offer-strip"><div><span className="eyebrow">{language === "al" ? "OFERTA AKTIVE" : language === "it" ? "PROMOZIONI ATTIVE" : "ACTIVE OFFERS"}</span><strong>{campaign ? campaign.title : language === "al" ? "Oferta tA? qarta, kur A?shtA? e disponueshme." : language === "it" ? "Promozioni chiare, quando disponibili." : "Useful offers, when a real campaign is active."}</strong><p>{campaign ? campaign.description : language === "al" ? "Ofertat shfaqen kA?tu kur ka njA? fushatA? aktive." : language === "it" ? "Le offerte appaiono qui quando A? attiva una campagna." : "Promotions appear here when a real campaign is active."}</p>{campaign && <span className="campaign-code">{campaign.discountType === "PERCENT" ? campaign.discountValue + "% OFF" : money.format(campaign.discountValue) + " OFF"} / {campaign.code}</span>}</div><Link className="button button-dark" href={campaign ? "/" + language + "#services" : "/" + language + "#contact"}>{campaign ? (language === "al" ? "Shiko shA?rbimet" : language === "it" ? "Scopri i servizi" : "Explore services") : c.contact}<span aria-hidden="true">?</span></Link></div>
        </div>
      </section>

      <section className="section section-estimator" aria-label={c.estimator}><div className="shell"><ProjectEstimator locale={language} /></div></section>

      <section className="section section-insights" id="insights" aria-labelledby="insights-title">
        <div className="shell"><div className="section-heading section-heading-dark"><div><div className="eyebrow">{language === "al" ? "SHÃ‹NIME PÃ‹R PUNÃ‹ MÃ‹ TÃ‹ MIRÃ‹" : language === "it" ? "SPUNTI PER IL LAVORO DIGITALE" : "NOTES FOR BETTER DIGITAL WORK"}</div><h2 id="insights-title">{c.insightsTitle}</h2></div><p className="section-intro">{language === "al" ? "Mendime praktike pÃ«r biznese qÃ« planifikojnÃ« website, procese dhe produkte tÃ« reja." : language === "it" ? "Ide pratiche per chi pianifica un sito, un flusso di lavoro o un prodotto digitale." : "Practical thinking for teams planning a website, a new workflow or their next product improvement."}</p></div>
          <div className="insights-grid">{c.insights.map((title, i) => <Reveal className="insight-card" delay={i * 0.07} key={title}><span>NOTE / {String(i + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{c.insightDetails[i]}</p></Reveal>)}</div>
        </div>
      </section>

      <section className="section section-contact" id="contact" aria-labelledby="contact-title">
        <div className="shell contact-layout"><div className="contact-copy"><div className="eyebrow">{language === "al" ? "NISIMI I BISEDÃ‹S / PA ANGAZHIM" : language === "it" ? "PARLIAMONE / SENZA IMPEGNO" : "START A CONVERSATION / NO OBLIGATION"}</div><h2 id="contact-title">{c.contactTitle}</h2><p>{c.contactIntro}</p><p className="contact-email">{language === "al" ? "Preferoni email?" : language === "it" ? "Preferisci lâ€™email?" : "Prefer email?"} <a href={"mailto:" + (process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@marawebsolutions.com")}>{process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@marawebsolutions.com"}</a></p><div className="contact-promise"><span className="signal-dot" />{language === "al" ? "KÃ«rkesa juaj i dÃ«rgohet drejtpÃ«rdrejt ekipit." : language === "it" ? "La richiesta viene inviata direttamente al team." : "Your enquiry goes directly to the Mara Web Solutions team."}</div></div><LeadForm locale={language} source="homepage-contact" /></div>
      </section>
    </main>
    <footer className="footer"><div className="shell footer-inner"><div className="footer-brand"><Image src="/branding/mara-logo-original.webp" alt="Mara Web Solutions" width={140} height={112} className="footer-logo" /><p>{c.footer}</p></div><div className="footer-links"><Link href={"/" + language + "#services"}>{c.nav[0]}</Link><Link href={"/" + language + "#work"}>{c.nav[1]}</Link><Link href={"/" + language + "#freelance"}>{c.nav[2]}</Link><Link href={"/" + language + "#contact"}>{language === "al" ? "Kontakt" : language === "it" ? "Contatti" : "Contact"}</Link></div><NewsletterForm locale={language} /><p className="copyright">Â© {new Date().getFullYear()} Mara Web Solutions</p></div></footer>
    <ConversionTools locale={language} whatsappNumber={whatsappNumber} campaign={campaign} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([
      { "@context": "https://schema.org", "@type": "ProfessionalService", name: "Mara Web Solutions", url: process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com", description: "Website development, ecommerce and custom digital solutions.", areaServed: ["Albania", "Italy", "Europe"], email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@marawebsolutions.com", knowsLanguage: ["sq", "en", "it"] },
      { "@context": "https://schema.org", "@type": "WebSite", name: "Mara Web Solutions", url: process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com", inLanguage: language }
    ]) }} />
  </>;
}

