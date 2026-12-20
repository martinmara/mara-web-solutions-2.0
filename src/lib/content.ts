export const locales = ["al", "en", "it"] as const;
export type Locale = (typeof locales)[number];

export const copy = {
  en: {
    nav: ["Services", "Work", "Affordable services", "About"],
    eyebrow: "DIGITAL EXPERIENCES BUILT TO MOVE BUSINESS FORWARD",
    headline: "Your business deserves a better digital experience.",
    intro: "We design and develop websites, ecommerce platforms and custom digital solutions that help businesses grow.",
    primary: "Start your project", secondary: "Explore our work", servicesEyebrow: "WHAT WE DO",
    servicesTitle: "Digital solutions, made for real business goals.",
    servicesIntro: "Strategy, interface design and engineering make digital work clearer for your customers and team.",
    workEyebrow: "SELECTED WORK", workTitle: "Real projects. Practical outcomes.",
    workIntro: "Projects across ecommerce, healthcare, productivity and automotive services. Visual concepts are labelled and are not presented as screenshots.",
    freelanceEyebrow: "NEED A HAND WITH SOMETHING SMALLER?",
    freelanceTitle: "Professional web help, with clear starting prices.",
    estimator: "Get a project estimate", contact: "Tell us what you need",
    footer: "Digital craftsmanship for businesses ready to grow.",
    aboutTitle: "Good digital work starts with a clear reason to build.",
    contactTitle: "Have a project in mind?",
    contactIntro: "Tell us what you want to achieve. We will review the requirements and get back to you with useful next steps.",
    process: ["Understand the goal", "Shape the experience", "Build with care", "Launch and improve"],
    processDetails: ["We define the audience, the job the site needs to do and how the team will evaluate it.", "We map important journeys, then design a clear interface around them.", "We develop, review and refine the product across real devices and screen sizes.", "We prepare a considered handover and a practical path for future improvements."],
    insightsTitle: "A few useful principles.",
    insights: ["Start with one clear customer action", "Use evidence in every project story", "Keep the first release focused"],
    insightDetails: ["A page works harder when its main next step is easy to understand and reach.", "Real screenshots, verified details and honest outcomes help people judge the work.", "A useful first version gives a team room to learn before adding complexity."]
  },
  al: {
    nav: ["Shërbimet", "Projektet", "Shërbime me çmime të qarta", "Rreth nesh"],
    eyebrow: "PËRVOJA DIGJITALE QË E ÇOJNË BIZNESIN PËRPARA",
    headline: "Biznesi juaj meriton një përvojë më të mirë digjitale.",
    intro: "Ne projektojmë dhe zhvillojmë website, ecommerce dhe zgjidhje digjitale të personalizuara që ndihmojnë bizneset të rriten.",
    primary: "Nisni projektin tuaj", secondary: "Shikoni projektet", servicesEyebrow: "ÇFARË BËJMË",
    servicesTitle: "Zgjidhje digjitale për objektiva reale biznesi.",
    servicesIntro: "Strategjia, dizajni dhe zhvillimi e bëjnë përvojën digjitale më të qartë për klientët dhe ekipin tuaj.",
    workEyebrow: "PROJEKTE TË PËRZGJEDHURA", workTitle: "Projekte reale. Punë e menduar mirë.",
    workIntro: "Projekte në ecommerce, shëndetësi, produktivitet dhe shërbime automobilistike. Konceptet vizuale janë të shënuara dhe nuk paraqiten si pamje reale.",
    freelanceEyebrow: "JU DUHET NDIHMË PËR DIÇKA MË TË VOGËL?",
    freelanceTitle: "Ndihmë profesionale për web me çmime të qarta.",
    estimator: "Merrni një vlerësim", contact: "Na tregoni çfarë ju nevojitet",
    footer: "Punë digjitale për biznese që duan të rriten.",
    aboutTitle: "Puna e mirë digjitale fillon me një arsye të qartë.",
    contactTitle: "Keni një projekt në mendje?",
    contactIntro: "Na tregoni çfarë dëshironi të arrini. Do t’i shqyrtojmë kërkesat dhe do t’ju përgjigjemi me hapat e dobishëm.",
    process: ["Kuptojmë objektivin", "Formësojmë përvojën", "Zhvillojmë me kujdes", "Publikojmë dhe përmirësojmë"],
    processDetails: ["Përcaktojmë audiencën, rolin e website-it dhe mënyrën si do të vlerësohet puna.", "Hartojmë rrugëtimet kryesore dhe projektojmë një ndërfaqe të qartë.", "Zhvillojmë, kontrollojmë dhe përmirësojmë produktin në pajisje dhe ekrane të ndryshme.", "Përgatisim dorëzimin dhe një plan praktik për përmirësimet e ardhshme."],
    insightsTitle: "Disa parime të dobishme.",
    insights: ["Nisuni nga një veprim i qartë", "Përdorni fakte në çdo histori projekti", "Mbajeni versionin e parë të përqendruar"],
    insightDetails: ["Një faqe funksionon më mirë kur hapi i radhës kuptohet dhe gjendet lehtë.", "Pamjet reale, hollësitë e verifikuara dhe rezultatet e sinqerta e ndihmojnë vizitorin të vlerësojë punën.", "Një version i dobishëm i parë lejon ekipin të mësojë para se të shtojë kompleksitet."]
  },
  it: {
    nav: ["Servizi", "Progetti", "Servizi accessibili", "Chi siamo"],
    eyebrow: "ESPERIENZE DIGITALI CHE FANNO AVANZARE IL BUSINESS",
    headline: "La tua azienda merita un’esperienza digitale migliore.",
    intro: "Progettiamo e sviluppiamo siti web, ecommerce e soluzioni digitali personalizzate per aiutare le aziende a crescere.",
    primary: "Avvia il tuo progetto", secondary: "Scopri i progetti", servicesEyebrow: "COSA FACCIAMO",
    servicesTitle: "Soluzioni digitali per obiettivi aziendali concreti.",
    servicesIntro: "Strategia, design e sviluppo rendono l’esperienza digitale più chiara per i clienti e per il tuo team.",
    workEyebrow: "PROGETTI SELEZIONATI", workTitle: "Progetti reali. Lavoro concreto.",
    workIntro: "Una selezione tra ecommerce, sanità, produttività e servizi auto. I concept visivi sono indicati e non vengono presentati come screenshot reali.",
    freelanceEyebrow: "TI SERVE UN PICCOLO INTERVENTO?",
    freelanceTitle: "Supporto web professionale a prezzi chiari.",
    estimator: "Richiedi una stima", contact: "Raccontaci di cosa hai bisogno",
    footer: "Soluzioni digitali per aziende che vogliono crescere.",
    aboutTitle: "Il buon lavoro digitale parte da un obiettivo chiaro.",
    contactTitle: "Hai un progetto in mente?",
    contactIntro: "Raccontaci cosa vuoi ottenere. Esamineremo le esigenze e ti proporremo i prossimi passi.",
    process: ["Capire l’obiettivo", "Dare forma all’esperienza", "Sviluppare con cura", "Lanciare e migliorare"],
    processDetails: ["Definiamo il pubblico, il ruolo del sito e come valutare il progetto.", "Mappiamo i percorsi principali e progettiamo un’interfaccia chiara.", "Sviluppiamo e perfezioniamo il prodotto su dispositivi e schermi diversi.", "Prepariamo la consegna e un percorso pratico per i miglioramenti futuri."],
    insightsTitle: "Alcuni principi utili.",
    insights: ["Parti da un’azione chiara", "Usa prove concrete nei casi studio", "Mantieni focalizzata la prima versione"],
    insightDetails: ["Una pagina funziona meglio quando il passo successivo è facile da capire e raggiungere.", "Screenshot reali, dettagli verificati e risultati onesti aiutano a valutare il lavoro.", "Una prima versione utile consente al team di imparare prima di aggiungere complessità."]
  }
} as const;

const serviceBase = [
  { slug: "website-development", icon: "web", category: "Websites", priceFrom: null, turnaround: "3–6 weeks" },
  { slug: "ecommerce-development", icon: "store", category: "Ecommerce", priceFrom: null, turnaround: "5–10 weeks" },
  { slug: "custom-web-applications", icon: "app", category: "Web applications", priceFrom: null, turnaround: "Scoped per project" },
  { slug: "wordpress-development", icon: "web", category: "WordPress", priceFrom: null, turnaround: "Scoped per project" },
  { slug: "seo-optimization", icon: "seo", category: "SEO", priceFrom: null, turnaround: "5–10 working days" },
  { slug: "business-automation", icon: "app", category: "Automation", priceFrom: null, turnaround: "Scoped per workflow" }
];
const serviceText = {
  en: [["Website design and development", "Fast, responsive websites designed around your business, customers and goals."], ["Ecommerce development", "Online stores with clear product journeys, reliable checkout and room to scale."], ["Custom web applications", "Purpose-built platforms, dashboards and workflows that solve real problems."], ["WordPress development", "Custom WordPress websites and practical improvements built for easy content management."], ["SEO optimization", "Technical improvements and useful content foundations that help people find you."], ["Automation and integrations", "Connected tools and workflows that reduce repetitive tasks and keep information moving."]],
  al: [["Dizajn dhe zhvillim website-i", "Website të shpejta dhe responsive, të ndërtuara rreth biznesit, klientëve dhe objektivave tuaja."], ["Zhvillim ecommerce", "Dyqane online me navigim të qartë, pagesa të besueshme dhe mundësi për t’u zgjeruar."], ["Aplikacione web të personalizuara", "Platforma, panele dhe procese të krijuara për të zgjidhur nevoja konkrete."], ["Zhvillim WordPress", "Website WordPress të personalizuara dhe përmirësime praktike për menaxhim të lehtë."], ["Optimizim SEO", "Përmirësime teknike dhe bazë e dobishme përmbajtjeje që i ndihmon njerëzit t’ju gjejnë."], ["Automatizime dhe integrime", "Mjete dhe procese të lidhura për të ulur punën e përsëritur dhe për të lëvizur informacionin."]],
  it: [["Design e sviluppo web", "Siti veloci e responsive, progettati intorno all’azienda, ai clienti e agli obiettivi."], ["Sviluppo ecommerce", "Negozi online con percorsi chiari, checkout affidabile e spazio per crescere."], ["Applicazioni web personalizzate", "Piattaforme, dashboard e flussi di lavoro costruiti per risolvere esigenze concrete."], ["Sviluppo WordPress", "Siti WordPress personalizzati e miglioramenti pratici per gestire facilmente i contenuti."], ["Ottimizzazione SEO", "Interventi tecnici e basi editoriali utili per aiutare le persone a trovarti."], ["Automazioni e integrazioni", "Strumenti e flussi collegati per ridurre le attività ripetitive e far circolare le informazioni."]]
};
export const services = serviceBase.map((service, index) => ({
  ...service,
  en: { title: serviceText.en[index][0], description: serviceText.en[index][1] },
  al: { title: serviceText.al[index][0], description: serviceText.al[index][1] },
  it: { title: serviceText.it[index][0], description: serviceText.it[index][1] }
}));

export const freelance = [
  { slug: "wordpress-fix", title: "WordPress fixes", price: 29, detail: "One clearly scoped issue, diagnosis and fix.", turnaround: "1–2 working days", deliverables: ["Issue diagnosis", "Agreed repair", "Short handover note"] },
  { slug: "elementor-customization", title: "Elementor customization", price: 25, detail: "A small layout, text or styling adjustment.", turnaround: "1–2 working days", deliverables: ["One agreed page adjustment", "Responsive check", "Short handover note"] },
  { slug: "website-speed-optimization", title: "Website speed optimization", price: 49, detail: "Initial performance review and agreed improvements.", turnaround: "3–5 working days", deliverables: ["Baseline checks", "Agreed optimization work", "Before and after notes"] },
  { slug: "seo-audit", title: "SEO audit", price: 39, detail: "Technical and on-page checks with an action list.", turnaround: "3–5 working days", deliverables: ["Technical checks", "On-page review", "Prioritized action list"] },
  { slug: "wordpress-migration", title: "WordPress migration", price: 59, detail: "One standard website migration; hosting costs excluded.", turnaround: "2–4 working days", deliverables: ["One site migration", "Basic functionality check", "DNS handover guidance"] },
  { slug: "landing-page-development", title: "Landing page development", price: 99, detail: "A focused, responsive landing page with supplied content.", turnaround: "5–7 working days", deliverables: ["One-page design and build", "Responsive layout", "Contact CTA integration"] }
];
const freelanceAl = ["Rregullime WordPress", "Personalizim Elementor", "Optimizim shpejtësie", "Audit SEO", "Migrim WordPress", "Zhvillim landing page"];
const freelanceIt = ["Correzioni WordPress", "Personalizzazione Elementor", "Ottimizzazione velocità", "Audit SEO", "Migrazione WordPress", "Sviluppo landing page"];
const freelanceDetails = {
  en: ["One scoped issue, diagnosis and repair.", "One small layout, copy or style adjustment.", "A first review and agreed performance improvements.", "Technical and page checks with a practical action list.", "One standard website migration. Hosting is not included.", "A responsive one-page build using supplied content."],
  al: ["Një problem i përcaktuar qartë, diagnostikim dhe rregullim.", "Një ndryshim i vogël në paraqitje, tekst ose stil.", "Kontroll fillestar dhe përmirësime të dakorduara për shpejtësinë.", "Kontrolle teknike dhe të faqeve me një listë veprimesh.", "Migrim standard i një website-i. Hosting-u nuk përfshihet.", "Zhvillim responsive i një faqeje me përmbajtjen e dhënë."],
  it: ["Un problema definito, diagnosi e correzione.", "Una piccola modifica a layout, testo o stile.", "Prima analisi e miglioramenti concordati delle prestazioni.", "Controlli tecnici e delle pagine con un elenco di azioni.", "Migrazione standard di un sito. Hosting escluso.", "Realizzazione responsive di una pagina con contenuti forniti."]
};
export function getFreelance(locale: string) {
  const lang: "al" | "en" | "it" = locale === "al" || locale === "sq" ? "al" : locale === "it" ? "it" : "en";
  const title = lang === "al" ? freelanceAl : lang === "it" ? freelanceIt : freelance.map((item) => item.title);
  return freelance.map((item, index) => ({ ...item, title: title[index], detail: freelanceDetails[lang][index] }));
}
export function getServices(locale: string) {
  const lang: Locale = locale === "al" || locale === "sq" ? "al" : locale === "it" ? "it" : "en";
  return services.map((service) => ({ ...service, ...service[lang] }));
}
export function getService(slug: string, locale: string) {
  const main = getServices(locale).find((service) => service.slug === slug);
  if (main) return { ...main, priceFrom: null as number | null, detail: main.description, deliverables: ["Discovery and requirements", "Design and development", "Testing and refinement", "Launch and handover"], turnaround: main.turnaround };
  const item = getFreelance(locale).find((service) => service.slug === slug);
  if (!item) return null;
  return { ...item, icon: "web", category: locale === "it" ? "Servizio freelance" : locale === "al" || locale === "sq" ? "Shërbim freelance" : "Freelance service", description: item.detail, priceFrom: item.price };
}

export const projects = [
  { slug: "giftcardshop", name: "GiftCardShop", category: "Ecommerce", summary: "Online gift cards and game top-ups with a responsive shopping experience.", stack: "WordPress · WooCommerce · Payments", href: "https://giftcardshop.al" },
  { slug: "duka-dental-clinic", name: "Duka Dental Clinic", category: "Healthcare", summary: "A dental clinic website for presenting services, patient information and appointment enquiries.", stack: "WordPress · Business website · Booking", href: "https://dukadentalclinic.al" },
  { slug: "task-manager", name: "Task Manager", category: "Web application", summary: "A web platform for organizing tasks and supporting team productivity.", stack: "React · Laravel · REST API", href: "https://task-manager-project.fly.dev" },
  { slug: "eno-jorgo-auto-service", name: "Eno & Jorgo Auto Service", category: "Automotive", summary: "An auto service website focused on services, trust and quick customer contact.", stack: "WordPress · Responsive · Local SEO", href: "https://enojorgoautoservice.com" }
];
const projectTranslations = {
  al: [["Ecommerce", "Dyqan online për gift cards dhe game top-ups, me navigim të thjeshtë dhe përvojë responsive."], ["Shëndetësi", "Website për shërbimet e klinikës dentare, informacionin për pacientët dhe kërkesat për takime."], ["Aplikacion web", "Platformë web për organizimin e detyrave dhe punën e ekipeve."], ["Automobilistikë", "Website për autoservis, me fokus te shërbimet, besueshmëria dhe kontakti i shpejtë."]],
  it: [["Ecommerce", "Negozio online di gift card e ricariche, con navigazione semplice ed esperienza responsive."], ["Sanità", "Sito per presentare i servizi della clinica, le informazioni per i pazienti e le richieste di appuntamento."], ["Applicazione web", "Piattaforma web per organizzare le attività e il lavoro dei team."], ["Automotive", "Sito per un’autofficina, con attenzione ai servizi, alla fiducia e al contatto rapido."]]
};
export function getProjects(locale: string) {
  const lang: "al" | "en" | "it" = locale === "al" || locale === "sq" ? "al" : locale === "it" ? "it" : "en";
  if (lang === "en") return projects;
  return projects.map((project, index) => ({ ...project, category: projectTranslations[lang][index][0], summary: projectTranslations[lang][index][1] }));
}
export const serviceSlugs = [...services.map((service) => service.slug), ...freelance.map((service) => service.slug)];
