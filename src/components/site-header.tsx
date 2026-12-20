"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export function SiteHeader({ locale }: { locale: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = locale === "sq"
    ? { services: "Shërbimet", work: "Projektet", freelance: "Shërbime freelance", about: "Rreth nesh", insights: "Ide", contact: "Na kontaktoni", open: "Hap menunë", close: "Mbyll menunë" }
    : locale === "it"
    ? { services: "Servizi", work: "Progetti", freelance: "Servizi freelance", about: "Chi siamo", insights: "Idee", contact: "Contattaci", open: "Apri menu", close: "Chiudi menu" }
    : { services: "Services", work: "Our work", freelance: "Freelance", about: "About", insights: "Insights", contact: "Start a project", open: "Open navigation", close: "Close navigation" };
  const items = [
    [t.services, "/" + locale + "#services"],
    [t.work, "/" + locale + "#work"],
    [t.freelance, "/" + locale + "#freelance"],
    [t.about, "/" + locale + "#about"],
    [t.insights, "/" + locale + "#insights"],
  ];

  return (
    <header className="site-header">
      <Link href={"/" + locale} className="brand" aria-label="Mara Web Solutions home" onClick={() => setMenuOpen(false)}>
        <Image src="/branding/mara-logo-original.webp" alt="Mara Web Solutions" width={160} height={128} priority className="brand-logo" />
      </Link>
      <nav id="primary-navigation" className={"site-nav" + (menuOpen ? " is-open" : "")} aria-label="Main navigation">
        {items.map(([label, href]) => <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>)}
      </nav>
      <div className="header-actions">
        <div className="language-switch" aria-label="Choose language">
          {["sq", "en", "it"].map(language => (
            <Link key={language} href={"/" + language} aria-current={locale === language ? "page" : undefined} className={locale === language ? "active" : ""}>{language.toUpperCase()}</Link>
          ))}
        </div>
        <Link className="button button-small header-cta" href={"/" + locale + "#contact"}>{t.contact}<span aria-hidden="true">↗</span></Link>
        <button type="button" className={"menu-toggle" + (menuOpen ? " is-open" : "")} aria-label={menuOpen ? t.close : t.open} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(open => !open)}>
          <span className="menu-lines" aria-hidden="true"><span /><span /></span>
        </button>
      </div>
    </header>
  );
}
