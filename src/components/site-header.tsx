import Image from "next/image";
import Link from "next/link";

export function SiteHeader({ locale }: { locale: string }) {
  const items = locale === "sq"
    ? [["Shërbimet", `/${locale}#services`], ["Projektet", `/${locale}#work`], ["Çmime të arsyeshme", `/${locale}#freelance`]]
    : locale === "it"
    ? [["Servizi", `/${locale}#services`], ["Progetti", `/${locale}#work`], ["Prezzi accessibili", `/${locale}#freelance`]]
    : [["Services", `/${locale}#services`], ["Work", `/${locale}#work`], ["Affordable", `/${locale}#freelance`]];
  return <header className="site-header"><Link href={`/${locale}`} className="brand" aria-label="Mara Web Solutions home">
    <Image src="/branding/mara-logo-original.webp" alt="Mara Web Solutions original logo" width={66} height={66} priority className="brand-logo"/>
    <span className="brand-words"><b>MARA WEB</b><strong>SOLUTIONS</strong></span>
  </Link><nav className="desktop-nav">{items.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
  <div className="header-actions"><div className="language-switch">{["sq","en","it"].map(l => <Link key={l} href={`/${l}`} className={locale===l?"active":""}>{l.toUpperCase()}</Link>)}</div><Link className="button button-small" href={`/${locale}#contact`}>{locale==="sq"?"Kontakto":locale==="it"?"Contattaci":"Let's talk"} <span>↗</span></Link></div></header>;
}
