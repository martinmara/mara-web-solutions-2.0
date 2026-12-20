export const locales = ["sq", "en", "it"] as const;
export type Locale = (typeof locales)[number];

export const copy = {
  en: {
    nav: ["Services", "Work", "Affordable services", "About"],
    eyebrow: "DIGITAL EXPERIENCES BUILT TO MOVE BUSINESS FORWARD",
    headline: "Your next idea deserves a powerful digital presence.",
    intro: "We design and develop thoughtful websites, online stores and custom digital products that help ambitious businesses grow.",
    primary: "Start your project",
    secondary: "Explore our work",
    servicesEyebrow: "WHAT WE DO",
    servicesTitle: "Digital solutions, made for real business goals.",
    workEyebrow: "SELECTED WORK",
    workTitle: "Real projects. Practical outcomes.",
    freelanceEyebrow: "NEED A HAND WITH SOMETHING SMALLER?",
    freelanceTitle: "Professional web help, without the big-agency price.",
    estimator: "Get a project estimate",
    contact: "Tell us what you need",
    footer: "Digital craftsmanship for businesses ready to grow."
  },
  sq: {
    nav: ["Shërbimet", "Projektet", "Shërbime me çmime të arsyeshme", "Rreth nesh"],
    eyebrow: "EKSPERIENCA DIGJITALE QË NDIHMOJNË BIZNESIN TË RRITET",
    headline: "Ideja juaj meriton një prezencë të fuqishme online.",
    intro: "Ne projektojmë dhe zhvillojmë website, dyqane online dhe produkte digjitale që ndihmojnë bizneset të rriten.",
    primary: "Nisni projektin tuaj",
    secondary: "Shikoni projektet",
    servicesEyebrow: "ÇFARË BËJMË",
    servicesTitle: "Zgjidhje digjitale për objektiva reale biznesi.",
    workEyebrow: "PROJEKTE TË PËRZGJEDHURA",
    workTitle: "Projekte reale. Rezultate praktike.",
    freelanceEyebrow: "JU DUHET NDIHMË PËR DIÇKA MË TË VOGËL?",
    freelanceTitle: "Shërbime profesionale web me çmime të arsyeshme.",
    estimator: "Merrni një vlerësim",
    contact: "Na tregoni çfarë ju nevojitet",
    footer: "Zgjidhje digjitale për biznese që duan të rriten."
  },
  it: {
    nav: ["Servizi", "Progetti", "Servizi accessibili", "Chi siamo"],
    eyebrow: "ESPERIENZE DIGITALI PER FAR CRESCERE IL TUO BUSINESS",
    headline: "La tua idea merita una presenza digitale di valore.",
    intro: "Progettiamo e sviluppiamo siti web, ecommerce e prodotti digitali personalizzati per aiutare le aziende a crescere.",
    primary: "Avvia il tuo progetto",
    secondary: "Scopri i progetti",
    servicesEyebrow: "COSA FACCIAMO",
    servicesTitle: "Soluzioni digitali per obiettivi aziendali concreti.",
    workEyebrow: "PROGETTI SELEZIONATI",
    workTitle: "Progetti reali. Risultati concreti.",
    freelanceEyebrow: "TI SERVE UN PICCOLO INTERVENTO?",
    freelanceTitle: "Servizi web professionali a prezzi accessibili.",
    estimator: "Richiedi una stima",
    contact: "Raccontaci di cosa hai bisogno",
    footer: "Soluzioni digitali per aziende che vogliono crescere."
  }
} as const;

export const services = [
  { slug: "website-development", icon: "web", title: "Website development", description: "Fast, responsive websites designed around your business, customers and goals." },
  { slug: "ecommerce-development", icon: "store", title: "Ecommerce development", description: "Online stores with clear product journeys, reliable checkout and room to scale." },
  { slug: "custom-web-applications", icon: "app", title: "Custom web applications", description: "Purpose-built platforms, dashboards and workflows that solve real problems." },
  { slug: "wordpress-development", icon: "web", title: "WordPress development", description: "Custom WordPress websites and practical improvements built for easy content management." },
  { slug: "seo-optimization", icon: "seo", title: "SEO and performance", description: "Technical improvements and useful content foundations that help people find you." },
  { slug: "business-automation", icon: "app", title: "Business automation and integrations", description: "Connected tools and workflows that reduce repetitive tasks and keep information moving." }
];

export const projects = [
  { slug: "giftcardshop", name: "GiftCardShop", category: "Ecommerce", summary: "An online gift card shopping experience.", stack: "WordPress · WooCommerce", href: "https://giftcardshop.al" },
  { slug: "duka-dental-clinic", name: "Duka Dental Clinic", category: "Healthcare", summary: "A professional digital presence for a dental clinic.", stack: "WordPress · Elementor", href: "" },
  { slug: "task-manager", name: "Task Manager", category: "Web application", summary: "A productivity-focused task management application.", stack: "Web application", href: "" },
  { slug: "eno-jorgo-auto-service", name: "Eno & Jorgo Auto Service", category: "Automotive", summary: "A digital presence for an automotive service business.", stack: "Website development", href: "" }
];

export const freelance = [
  { title: "WordPress troubleshooting", price: 29, detail: "One clearly scoped issue, diagnosis and fix." },
  { title: "Elementor content update", price: 25, detail: "A small layout, text or styling adjustment." },
  { title: "Website speed optimization", price: 49, detail: "Initial performance review and agreed improvements." },
  { title: "Basic SEO audit", price: 39, detail: "Technical and on-page checks with an action list." },
  { title: "WordPress migration", price: 59, detail: "One standard website migration; hosting costs excluded." },
  { title: "One-page landing website", price: 99, detail: "A focused, responsive landing page with supplied content." }
];
