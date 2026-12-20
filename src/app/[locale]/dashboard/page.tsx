import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { locales, type Locale } from "@/lib/content";
import { SiteHeader } from "@/components/site-header";
import { LogoutButton } from "@/components/logout-button";
import { NotificationPreference } from "@/components/notification-preference";
import { ProjectMessageForm } from "@/components/project-message-form";

export const dynamic = "force-dynamic";

export default async function CustomerDashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  const language = locale as Locale;
  const user = await getCurrentUser();
  if (!user) redirect("/" + language + "/login");
  const now = new Date();
  const [leads, estimates, orders, projects, saved, notifications, offers] = await Promise.all([
    prisma.lead.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.projectEstimate.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.serviceOrder.findMany({ where: { userId: user.id }, include: { service: true }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.customerProject.findMany({ where: { userId: user.id }, include: { messages: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "asc" } } }, orderBy: { updatedAt: "desc" }, take: 20 }),
    prisma.savedService.findMany({ where: { userId: user.id }, include: { service: true }, orderBy: { createdAt: "desc" } }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.offer.findMany({ where: { active: true, startsAt: { lte: now }, endsAt: { gte: now } }, include: { codes: { where: { active: true }, take: 3 } }, orderBy: { endsAt: "asc" }, take: 10 })
  ]);
  const usableOffers = offers.filter((offer) => (offer.maxRedemptions === null || offer.redemptions < offer.maxRedemptions) && offer.codes.some((code) => code.maxRedemptions === null || code.redemptions < code.maxRedemptions));

  const t = language === "al"
    ? { portal: "PORTALI I KLIENTIT", welcome: "Mirë se vini", enquiries: "Kërkesat tuaja", estimates: "Vlerësimet e projekteve", orders: "Porositë e shërbimeve", projects: "Projektet aktive", saved: "Shërbimet e ruajtura", offers: "Kode zbritjeje", notifications: "Njoftimet", settings: "Cilësimet e llogarisë", empty: "Nuk ka ende të dhëna për këtë seksion.", view: "Shiko shërbimin", date: "Krijuar", progress: "Përparimi", status: "Statusi", estimateRange: "Intervali fillestar", emailVerified: "Email i verifikuar", admin: "Hap CRM-në e administratorit", back: "Kthehu te faqja kryesore" }
    : language === "it"
    ? { portal: "PORTALE CLIENTI", welcome: "Bentornato", enquiries: "Le tue richieste", estimates: "Stime dei progetti", orders: "Ordini di servizio", projects: "Progetti attivi", saved: "Servizi salvati", offers: "Codici sconto", notifications: "Notifiche", settings: "Impostazioni account", empty: "Non ci sono ancora elementi in questa sezione.", view: "Vedi servizio", date: "Creato", progress: "Avanzamento", status: "Stato", estimateRange: "Fascia iniziale", emailVerified: "Email verificata", admin: "Apri il CRM amministrativo", back: "Torna alla home" }
    : { portal: "CUSTOMER PORTAL", welcome: "Welcome back", enquiries: "Your enquiries", estimates: "Project estimates", orders: "Service orders", projects: "Active projects", saved: "Saved services", offers: "Discount codes", notifications: "Notifications", settings: "Account settings", empty: "Nothing here yet.", view: "View service", date: "Created", progress: "Progress", status: "Status", estimateRange: "Initial range", emailVerified: "Email verified", admin: "Open the admin CRM", back: "Back to home" };
  const currency = new Intl.NumberFormat(language === "al" ? "sq-AL" : language === "it" ? "it-IT" : "en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const statusName = (value: string) => value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

  return <><SiteHeader locale={language} /><main className="dashboard-page"><div className="dashboard-shell">
    <header className="dashboard-top"><div><div className="eyebrow">{t.portal} / {user.isAdmin ? "ADMIN" : "CUSTOMER"}</div><h1>{t.welcome}, {user.name.split(" ")[0]}.</h1><p>{user.email} · {t.emailVerified}</p></div><div className="dashboard-top-actions">{user.isAdmin && <Link className="button button-small" href="/admin">{t.admin}</Link>}<LogoutButton locale={language} /></div></header>
    <section className="dashboard-summary"><div><b>{leads.length}</b><span>{t.enquiries}</span></div><div><b>{estimates.length}</b><span>{t.estimates}</span></div><div><b>{orders.length}</b><span>{t.orders}</span></div><div><b>{projects.length}</b><span>{t.projects}</span></div></section>
    <div className="dashboard-grid">
      <section className="dashboard-panel dashboard-wide"><div className="dashboard-panel-head"><div><div className="eyebrow">01 / CRM</div><h2>{t.enquiries}</h2></div><Link href={"/" + language + "#contact"}>{language === "al" ? "Dërgoni kërkesë" : language === "it" ? "Invia una richiesta" : "Send an enquiry"} ↗</Link></div>
        {leads.length ? <div className="dashboard-list">{leads.map((lead) => <article key={lead.id}><div><b>{lead.service || (language === "al" ? "Kërkesë e përgjithshme" : language === "it" ? "Richiesta generale" : "General enquiry")}</b><small>{t.date}: {lead.createdAt.toLocaleDateString(language === "al" ? "sq-AL" : language === "it" ? "it-IT" : "en-IE")}</small></div><span className={"status-pill status-" + lead.status.toLowerCase()}>{statusName(lead.status)}</span></article>)}</div> : <p className="dashboard-empty">{t.empty}</p>}
      </section>
      <section className="dashboard-panel"><div className="eyebrow">02 / ESTIMATE</div><h2>{t.estimates}</h2>{estimates.length ? <div className="dashboard-list">{estimates.map((estimate) => <article key={estimate.id}><div><b>{estimate.websiteType === "app" ? "Web application" : estimate.websiteType === "store" ? "Ecommerce" : language === "al" ? "Website biznesi" : language === "it" ? "Sito aziendale" : "Business website"}</b><small>{t.date}: {estimate.createdAt.toLocaleDateString()}</small></div><strong>{currency.format(estimate.estimatedMin)} – {currency.format(estimate.estimatedMax)}</strong></article>)}</div> : <p className="dashboard-empty">{t.empty}</p>}<Link className="dashboard-inline-link" href={"/" + language + "#estimate"}>{language === "al" ? "Merrni vlerësim tjetër" : language === "it" ? "Richiedi un’altra stima" : "Start another estimate"} ↗</Link></section>
      <section className="dashboard-panel"><div className="eyebrow">03 / ORDERS</div><h2>{t.orders}</h2>{orders.length ? <div className="dashboard-list">{orders.map((order) => <article key={order.id}><div><b>{order.service.title}</b><small>{t.date}: {order.createdAt.toLocaleDateString()}</small></div><span className="status-pill">{statusName(order.status)}</span></article>)}</div> : <p className="dashboard-empty">{t.empty}</p>}</section>
      <section className="dashboard-panel dashboard-wide"><div className="eyebrow">04 / PROJECT SPACE</div><h2>{t.projects}</h2>{projects.length ? projects.map((project) => <article className="customer-project-card" key={project.id}><div className="customer-project-head"><div><h3>{project.title}</h3><span className="status-pill">{statusName(project.status)}</span></div><b>{project.progress}%</b></div><div className="progress-track"><span style={{ width: Math.max(0, Math.min(100, project.progress)) + "%" }} /></div>{project.description && <p>{project.description}</p>}<div className="project-thread">{project.messages.map((message) => <p key={message.id}><b>{message.author.name}</b><span>{message.body}</span><small>{message.createdAt.toLocaleString()}</small></p>)}</div><ProjectMessageForm projectId={project.id} locale={language} /></article>) : <p className="dashboard-empty">{t.empty}</p>}</section>
      <section className="dashboard-panel"><div className="eyebrow">05 / SAVED</div><h2>{t.saved}</h2>{saved.length ? <div className="dashboard-list">{saved.map(({ service }) => <article key={service.id}><div><b>{service.title}</b><small>{service.category}</small></div><Link href={"/" + language + "/services/" + service.slug}>{t.view} ↗</Link></article>)}</div> : <p className="dashboard-empty">{t.empty}</p>}</section>
      <section className="dashboard-panel"><div className="eyebrow">06 / CAMPAIGNS</div><h2>{t.offers}</h2>{usableOffers.length ? <div className="dashboard-list">{usableOffers.map((offer) => <article key={offer.id}><div><b>{offer.title}</b><small>{offer.endsAt.toLocaleDateString()}</small></div><strong>{offer.codes[0].code}</strong></article>)}</div> : <p className="dashboard-empty">{t.empty}</p>}</section>
      <section className="dashboard-panel"><div className="eyebrow">07 / UPDATES</div><h2>{t.notifications}</h2>{notifications.length ? <div className="dashboard-list">{notifications.map((notification) => <article key={notification.id}><div><b>{notification.title}</b><small>{notification.createdAt.toLocaleDateString()}</small></div><span>{notification.readAt ? "" : "NEW"}</span></article>)}</div> : <p className="dashboard-empty">{t.empty}</p>}</section>
      <section className="dashboard-panel"><div className="eyebrow">08 / SETTINGS</div><h2>{t.settings}</h2><NotificationPreference initialValue={user.notificationsEnabled} locale={language} /><p className="dashboard-email">{user.email}</p></section>
    </div>
    <footer className="dashboard-footer"><Link href={"/" + language}>{t.back}</Link><span>Mara Web Solutions / Client Portal</span></footer>
  </div></main></>;
}
