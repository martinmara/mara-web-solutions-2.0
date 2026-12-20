import Link from "next/link";
import { notFound } from "next/navigation";
import { locales, serviceSlugs, type Locale } from "@/lib/content";
import { getPublicService, isServiceSaved } from "@/lib/public-catalog";
import { getCurrentUser } from "@/lib/auth";
import { SaveServiceButton } from "@/components/save-service-button";
import { ServiceOrderRequest } from "@/components/service-order-request";
import { SiteHeader } from "@/components/site-header";
import { LeadForm } from "@/components/lead-form";
import { Reveal, PageTransition } from "@/components/animated";

const labels = {
  en: { eyebrow: "SERVICE / PRACTICAL DIGITAL WORK", scope: "What is included", process: "A clear process, from idea to launch.", pricing: "Starting price", scoped: "Scoped to your project", turnaround: "Typical turnaround", request: "Request this service", details: "Tell us what you need and we will confirm the scope before work begins.", faq: "Frequently asked questions", q1: "What happens after I enquire?", a1: "We review the requirements and follow up to confirm fit, scope, timing and a clear price.", q2: "Are third-party costs included?", a2: "Hosting, domains, paid plugins and other external costs are listed separately where applicable.", q3: "Can the scope change?", a3: "Yes. We agree any changes before extra work begins.", back: "All services", included: ["Discovery and requirements", "Design and implementation", "Responsive and browser review", "Handover and next steps"], freelanceIncluded: ["Confirm the requested scope", "Complete the agreed work", "Review and handover"] },
  al: { eyebrow: "SHËRBIM / ZGJIDHJE DIGJITALE PRAKTIKE", scope: "Çfarë përfshihet", process: "Proces i qartë, nga ideja te publikimi.", pricing: "Çmimi fillestar", scoped: "Përcaktohet sipas projektit", turnaround: "Afati i zakonshëm", request: "Kërkoni këtë shërbim", details: "Na tregoni çfarë ju nevojitet dhe do ta konfirmojmë fushën para fillimit.", faq: "Pyetje të shpeshta", q1: "Çfarë ndodh pas kërkesës?", a1: "Shqyrtojmë kërkesat dhe ju kontaktojmë për të konfirmuar përshtatjen, fushën, afatin dhe çmimin.", q2: "A përfshihen kostot e palëve të treta?", a2: "Hosting-u, domenet, shtojcat me pagesë dhe kostot e tjera të jashtme shënohen veçmas kur zbatohen.", q3: "A mund të ndryshojë fusha?", a3: "Po. Çdo ndryshim miratohet para se të nisë puna shtesë.", back: "Të gjitha shërbimet", included: ["Kërkesat dhe objektivat", "Dizajn dhe zhvillim", "Kontroll responsive dhe në shfletues", "Dorëzim dhe hapat e radhës"], freelanceIncluded: ["Konfirmimi i fushës së kërkuar", "Përfundimi i punës së dakorduar", "Kontrolli dhe dorëzimi"] },
  it: { eyebrow: "SERVIZIO / SOLUZIONI DIGITALI PRATICHE", scope: "Cosa è incluso", process: "Un percorso chiaro, dall’idea al lancio.", pricing: "Prezzo di partenza", scoped: "Definito in base al progetto", turnaround: "Tempistiche indicative", request: "Richiedi questo servizio", details: "Raccontaci di cosa hai bisogno. Confermeremo l’ambito prima di iniziare.", faq: "Domande frequenti", q1: "Cosa succede dopo la richiesta?", a1: "Esaminiamo le esigenze e ti ricontattiamo per definire compatibilità, ambito, tempi e prezzo.", q2: "I costi di terze parti sono inclusi?", a2: "Hosting, domini, plugin a pagamento e altri costi esterni vengono indicati separatamente.", q3: "L’ambito può cambiare?", a3: "Sì. Concordiamo ogni modifica prima di iniziare il lavoro aggiuntivo.", back: "Tutti i servizi", included: ["Analisi e requisiti", "Design e sviluppo", "Verifica responsive e browser", "Consegna e prossimi passi"], freelanceIncluded: ["Conferma dell’ambito richiesto", "Svolgimento del lavoro concordato", "Verifica e consegna"] }
};

export function generateStaticParams() {
  return locales.flatMap((locale) => serviceSlugs.map((slug) => ({ locale, slug })));
}

export default async function ServicePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  const language = locale as Locale;
  const [service, user] = await Promise.all([getPublicService(slug, language), getCurrentUser()]);
  if (!service) notFound();
  const saved = user ? await isServiceSaved(user.id, slug, language) : false;
  const t = labels[language];
  const money = new Intl.NumberFormat(language === "al" ? "sq-AL" : language === "it" ? "it-IT" : "en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const isFreelance = typeof service.priceFrom === "number";
  const included: readonly string[] = service.deliverables.length ? service.deliverables : isFreelance ? t.freelanceIncluded : t.included;

  return <PageTransition><SiteHeader locale={language} /><main className="service-detail-page">
    <section className="page-hero service-detail-hero"><div className="shell"><div className="eyebrow">{t.eyebrow} / {service.category}</div><h1>{service.title}</h1><p>{service.detail}</p><div className="service-facts"><div><small>{t.pricing}</small><b>{isFreelance ? money.format(service.priceFrom as number) : t.scoped}</b></div><div><small>{t.turnaround}</small><b>{service.turnaround}</b></div></div><Link className="button" href="#service-request">{t.request}<span aria-hidden="true">↗</span></Link></div></section>
    <section className="section"><div className="shell service-content-grid"><div><div className="eyebrow">01 / {t.scope}</div><h2>{service.title}</h2><p className="section-intro">{service.description}</p><div className="service-deliverables">{included.map((item, i) => <Reveal key={item} delay={i * 0.06}><div><span>{String(i + 1).padStart(2, "0")}</span><b>{item}</b></div></Reveal>)}</div></div><aside className="service-process-card"><div className="eyebrow">MARA / DELIVERY</div><h3>{t.process}</h3><p>{t.details}</p><Link className="text-link" href={"/" + language + "#services"}>{t.back}<b aria-hidden="true">↗</b></Link></aside></div></section>
    <section className="section section-freelance"><div className="shell">{isFreelance && <ServiceOrderRequest locale={language} slug={slug} title={service.title} price={service.priceFrom as number} authenticated={Boolean(user)} />}<div className="eyebrow">02 / {t.faq}</div><h2 className="detail-section-title">{t.faq}</h2><div className="faq-list">{[[t.q1,t.a1],[t.q2,t.a2],[t.q3,t.a3]].map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></section>
    <section className="section section-contact" id="service-request"><div className="shell contact-layout"><div className="contact-copy"><div className="eyebrow">03 / {t.request}</div><h2>{t.request}</h2><p>{t.details}</p></div><LeadForm locale={language} source="service-page" service={service.title} /></div></section>
  </main><footer className="footer"><div className="shell footer-inner"><p className="copyright">© {new Date().getFullYear()} Mara Web Solutions</p><Link href={"/" + language}>{t.back}</Link></div></footer>
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Service", name: service.title, description: service.description, provider: { "@type": "ProfessionalService", name: "Mara Web Solutions", url: process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com" }, areaServed: ["Albania", "Italy", "Europe"], offers: isFreelance ? { "@type": "Offer", price: service.priceFrom, priceCurrency: "EUR" } : undefined }) }} />
  </PageTransition>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const service = await getPublicService(slug, locale);
  if (!service) return {};
  return { title: service.title + (locale === "al" ? " në Shqipëri" : locale === "it" ? " in Italia" : ""), description: service.description, alternates: { canonical: "/" + locale + "/services/" + slug, languages: { al: "/al/services/" + slug, en: "/en/services/" + slug, it: "/it/services/" + slug } } };
}
