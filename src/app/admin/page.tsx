import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminLeadTable } from "@/components/admin-lead-table";
import { AdminServiceManager } from "@/components/admin-service-manager";
import { AdminOfferManager } from "@/components/admin-offer-manager";
import { AdminNewsletterManager } from "@/components/admin-newsletter-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin CRM | Mara Web Solutions", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/en/login?next=/admin");
  if (!user.isAdmin) notFound();
  const now = new Date();
  const [totalLeads, newLeads, activeDiscussion, converted, activeProjects, serviceOrders, subscribers, activeOffers, leads, services, offers, projects, users, recentAudit, blogPosts, newsletterRows] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.lead.count({ where: { status: { in: ["CONTACTED", "IN_DISCUSSION"] } } }),
    prisma.lead.count({ where: { status: "WON" } }),
    prisma.customerProject.count({ where: { status: { not: "LIVE" } } }),
    prisma.serviceOrder.count({ where: { status: { in: ["NEW", "IN_PROGRESS"] } } }),
    prisma.newsletterSubscriber.count({ where: { confirmedAt: { not: null }, unsubscribedAt: null } }),
    prisma.offer.count({ where: { active: true, startsAt: { lte: now }, endsAt: { gte: now } } }),
    prisma.lead.findMany({ orderBy: [{ priority: "desc" }, { createdAt: "desc" }], take: 80, select: { id: true, name: true, email: true, phone: true, company: true, service: true, budget: true, source: true, status: true, priority: true, internalNotes: true, followUpAt: true, createdAt: true } }),
    prisma.service.findMany({ orderBy: [{ locale: "asc" }, { sortOrder: "asc" }, { updatedAt: "desc" }], take: 100 }),
    prisma.offer.findMany({ include: { codes: { orderBy: { createdAt: "asc" } } }, orderBy: { createdAt: "desc" }, take: 60 }),
    prisma.portfolioProject.findMany({ orderBy: [{ featured: "desc" }, { updatedAt: "desc" }], take: 50, select: { id: true, name: true, slug: true, category: true, published: true, featured: true, updatedAt: true } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 60, select: { id: true, name: true, email: true, active: true, emailVerifiedAt: true, createdAt: true, roles: { include: { role: { select: { name: true } } } } } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 12, select: { id: true, action: true, entity: true, entityId: true, createdAt: true, user: { select: { name: true, email: true } } } }),
    prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" }, take: 30, select: { id: true, title: true, slug: true, locale: true, published: true, updatedAt: true } }),
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, email: true, locale: true, confirmedAt: true, unsubscribedAt: true, createdAt: true } })
  ]);
  const serviceData = services.map((service) => ({ ...service, priceFrom: service.priceFrom === null ? null : Number(service.priceFrom) }));
  const offerData = offers.map((offer) => ({ ...offer, discountValue: Number(offer.discountValue), startsAt: offer.startsAt.toISOString(), endsAt: offer.endsAt.toISOString() }));

  return <main className="admin-app">
    <aside className="admin-sidebar"><Link className="admin-sidebar-brand" href="/en">MARA<span> / ADMIN</span></Link><div className="admin-sidebar-user"><span>{user.name.slice(0, 1).toUpperCase()}</span><div><b>{user.name}</b><small>{user.email}</small></div></div><nav><a href="#overview">Overview</a><a href="#crm">CRM / Leads</a><a href="#services">Services</a><a href="#portfolio">Portfolio</a><a href="#offers">Offers</a><a href="#users">Users</a><a href="#content">Content & SEO</a><a href="#newsletter">Newsletter</a><a href="#activity">Audit log</a></nav><Link className="admin-back-link" href="/en">← Public website</Link></aside>
    <div className="admin-main"><header className="admin-topbar"><div><div className="eyebrow">SECURE WORKSPACE / MARA WEB SOLUTIONS</div><h1>Business overview</h1></div><div className="admin-online"><i /> Authenticated administrator</div></header>
      <section className="admin-overview" id="overview"><div className="admin-section-head"><div><div className="eyebrow">LIVE DATABASE / OVERVIEW</div><h2>Today at a glance</h2></div><span>Updated {now.toLocaleString()}</span></div><div className="admin-stats">
        {[["Total leads", totalLeads], ["New leads", newLeads], ["In discussion", activeDiscussion], ["Converted customers", converted], ["Active projects", activeProjects], ["Open service orders", serviceOrders], ["Confirmed subscribers", subscribers], ["Active campaigns", activeOffers]].map(([label, count]) => <article className="admin-stat-card" key={String(label)}><span>{label}</span><b>{count}</b><small>Database count</small></article>)}
      </div></section>
      <section className="admin-section" id="crm"><div className="admin-section-head"><div><div className="eyebrow">01 / CUSTOMER RELATIONSHIP MANAGEMENT</div><h2>Lead inbox</h2></div><span>{leads.length} recent records</span></div><AdminLeadTable initialLeads={leads.map((lead) => ({ ...lead, followUpAt: lead.followUpAt?.toISOString() || null, createdAt: lead.createdAt.toISOString() }))} /></section>
      <section className="admin-section" id="services"><div className="admin-section-head"><div><div className="eyebrow">02 / CATALOGUE</div><h2>Service management</h2></div><span>{services.length} database services</span></div><AdminServiceManager initialServices={serviceData} /></section>
      <section className="admin-section" id="portfolio"><div className="admin-section-head"><div><div className="eyebrow">03 / WORK</div><h2>Portfolio projects</h2></div><span>{projects.length} database projects</span></div><div className="admin-record-list">{projects.length ? projects.map((project) => <article key={project.id}><div><b>{project.name}</b><small>/{project.slug} · {project.category} · Updated {project.updatedAt.toLocaleDateString()}</small></div><span>{project.featured ? "FEATURED · " : ""}{project.published ? "PUBLISHED" : "DRAFT"}</span></article>) : <div className="admin-empty">No portfolio records are in the database yet. The public site currently uses the verified launch portfolio until these records are seeded.</div>}</div></section>
      <section className="admin-section" id="offers"><div className="admin-section-head"><div><div className="eyebrow">04 / CAMPAIGNS</div><h2>Offers and discount codes</h2></div><span>{offers.length} campaigns</span></div><AdminOfferManager initialOffers={offerData} /></section>
      <section className="admin-section" id="users"><div className="admin-section-head"><div><div className="eyebrow">05 / ACCOUNTS</div><h2>Customer accounts</h2></div><span>{users.length} recent users</span></div><div className="admin-record-list">{users.length ? users.map((customer) => <article key={customer.id}><div><b>{customer.name}</b><small>{customer.email} · Joined {customer.createdAt.toLocaleDateString()}</small></div><span>{customer.roles.map((link) => link.role.name).join(", ")} · {customer.emailVerifiedAt ? "VERIFIED" : "UNVERIFIED"} · {customer.active ? "ACTIVE" : "DISABLED"}</span></article>) : <div className="admin-empty">No customer accounts yet.</div>}</div></section>
      <section className="admin-section" id="content"><div className="admin-section-head"><div><div className="eyebrow">06 / CONTENT & SEO</div><h2>Published content</h2></div><span>{blogPosts.length} blog records</span></div><div className="admin-record-list">{blogPosts.length ? blogPosts.map((post) => <article key={post.id}><div><b>{post.title}</b><small>/{post.locale}/insights/{post.slug} · Updated {post.updatedAt.toLocaleDateString()}</small></div><span>{post.published ? "PUBLISHED" : "DRAFT"}</span></article>) : <div className="admin-empty">No blog content is published. Service metadata is managed with each service record.</div>}</div></section>
      <section className="admin-section" id="newsletter"><div className="admin-section-head"><div><div className="eyebrow">07 / PERMISSION BASED EMAIL</div><h2>Newsletter subscribers</h2></div><span>{newsletterRows.length} recent records</span></div><AdminNewsletterManager initialSubscribers={newsletterRows.map((item) => ({ ...item, confirmedAt: item.confirmedAt?.toISOString() || null, unsubscribedAt: item.unsubscribedAt?.toISOString() || null, createdAt: item.createdAt.toISOString() }))} /></section>
      <section className="admin-section" id="activity"><div className="admin-section-head"><div><div className="eyebrow">07 / ACCOUNTABILITY</div><h2>Recent audit activity</h2></div><span>Newest first</span></div><div className="admin-record-list">{recentAudit.length ? recentAudit.map((entry) => <article key={entry.id}><div><b>{entry.action}</b><small>{entry.entity}{entry.entityId ? " · " + entry.entityId : ""} · {entry.user?.name || "System"}</small></div><time>{entry.createdAt.toLocaleString()}</time></article>) : <div className="admin-empty">Audit activity will appear as administrators make changes.</div>}</div></section>
      <footer className="admin-footer">Authenticated as {user.email} · Admin access is checked on every protected request.</footer>
    </div>
  </main>;
}
