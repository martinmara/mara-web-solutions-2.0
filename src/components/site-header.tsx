"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function SiteHeader({ locale }: { locale: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const currentLocale = locale === "sq" ? "al" : locale;
  const pathname = usePathname();
  const t = currentLocale === "al"
    ? { services: "Shërbimet", work: "Projektet", freelance: "Shërbime freelance", about: "Rreth nesh", insights: "Ide", contact: "Na kontaktoni", open: "Hap menunë", close: "Mbyll menunë" }
    : currentLocale === "it"
    ? { services: "Servizi", work: "Progetti", freelance: "Servizi freelance", about: "Chi siamo", insights: "Idee", contact: "Contattaci", open: "Apri il menu", close: "Chiudi il menu" }
    : { services: "Services", work: "Our work", freelance: "Freelance", about: "About", insights: "Insights", contact: "Start a project", open: "Open navigation", close: "Close navigation" };
  const items = [
    [t.services, "/" + currentLocale + "#services"],
    [t.work, "/" + currentLocale + "#work"],
    [t.freelance, "/" + currentLocale + "#freelance"],
    [t.about, "/" + currentLocale + "#about"],
    [t.insights, "/" + currentLocale + "#insights"],
  ];
  const translatedPath = (language: string) => {
    const path = (pathname || "/" + currentLocale).replace(/^\/(al|sq|en|it)(?=\/|$)/, "/" + language);
    return path === pathname ? "/" + language : path;
  };

  return (
    <header className="site-header">
      <Link href={"/" + currentLocale} className="brand" aria-label="Mara Web Solutions home" onClick={() => setMenuOpen(false)}>
        <Image src="/branding/mara-logo-original.webp" alt="Mara Web Solutions" width={160} height={128} priority className="brand-logo" />
      </Link>
      <nav id="primary-navigation" className={"site-nav" + (menuOpen ? " is-open" : "")} aria-label="Main navigation">
        {items.map(([label, href]) => <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <nav className="language-switch" aria-label="Choose language">
          {["al", "en", "it"].map(language => <Link key={language} href={translatedPath(language)} lang={language} aria-current={currentLocale === language ? "page" : undefined} className={currentLocale === language ? "active" : ""}>{language.toUpperCase()}</Link>)}
        </nav>
        <Link className="button button-small header-cta" href={"/" + currentLocale + "#contact"}>{t.contact}<span aria-hidden="true">↗</span></Link>
        <button type="button" className={"menu-toggle" + (menuOpen ? " is-open" : "")} aria-label={menuOpen ? t.close : t.open} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(open => !open)}>
          <span className="menu-lines" aria-hidden="true"><span /><span /></span>
        </button>
      </div>
    </header>
  );
}
