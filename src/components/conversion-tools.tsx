"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LeadForm } from "@/components/lead-form";

type Campaign = { slug: string; title: string; description: string; discountType: string; discountValue: number; code: string; frequencyDays: number; endsAt: string };
const copy = {
  en: { title: "Before you go...", body: "Let's make your next digital project happen.", offer: "Get a free website consultation.", cta: "Request a consultation", close: "Close", mobile: "Talk about your project", explore: "Explore services", code: "Campaign code", copied: "Copied", copy: "Copy code" },
  al: { title: "Para se të largoheni...", body: "Le ta bëjmë realitet projektin tuaj të ardhshëm digjital.", offer: "Merrni një konsultë falas për website-in.", cta: "Kërkoni konsultë", close: "Mbyll", mobile: "Flisni për projektin", explore: "Shikoni shërbimet", code: "Kodi i fushatës", copied: "U kopjua", copy: "Kopjo kodin" },
  it: { title: "Prima di andare...", body: "Realizziamo il tuo prossimo progetto digitale.", offer: "Richiedi una consulenza gratuita sul sito.", cta: "Richiedi una consulenza", close: "Chiudi", mobile: "Parliamo del progetto", explore: "Scopri i servizi", code: "Codice promozionale", copied: "Copiato", copy: "Copia il codice" }
};

export function ConversionTools({ locale, whatsappNumber, campaign }: { locale: string; whatsappNumber?: string; campaign?: Campaign | null }) {
  const language = (locale === "al" || locale === "it" ? locale : "en") as keyof typeof copy;
  const t = copy[language];
  const [open, setOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [copied, setCopied] = useState(false);
  const digits = (whatsappNumber || "").replace(/\D/g, "");
  const safeWhatsApp = digits.length >= 8 && digits.length <= 15 ? digits : "";

  useEffect(() => {
    const duration = campaign ? campaign.frequencyDays : 7;
    const key = campaign ? "mara-offer-" + campaign.slug : "mara-consultation-dismissed";
    try { if (Number(localStorage.getItem(key) || 0) > Date.now()) return; } catch { return; }
    let triggered = false;
    const reveal = () => { if (triggered) return; triggered = true; setOpen(true); };
    const onExit = (event: MouseEvent) => { if (window.matchMedia("(pointer: fine)").matches && event.clientY <= 0 && event.relatedTarget === null) reveal(); };
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 500 && window.scrollY / scrollable > 0.58) reveal();
    };
    const timer = window.setTimeout(reveal, 45000);
    document.addEventListener("mouseout", onExit);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.clearTimeout(timer); document.removeEventListener("mouseout", onExit); window.removeEventListener("scroll", onScroll); };
  }, [campaign?.slug, campaign?.frequencyDays]);

  function dismiss() {
    setOpen(false);
    const duration = campaign ? campaign.frequencyDays : 7;
    const key = campaign ? "mara-offer-" + campaign.slug : "mara-consultation-dismissed";
    try { localStorage.setItem(key, String(Date.now() + duration * 86_400_000)); } catch {}
  }
  async function copyCode() {
    if (!campaign) return;
    try { await navigator.clipboard.writeText(campaign.code); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch {}
  }
  const discount = campaign ? campaign.discountType === "PERCENT" ? campaign.discountValue + "% OFF" : new Intl.NumberFormat(language === "al" ? "sq-AL" : language === "it" ? "it-IT" : "en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(campaign.discountValue) + " OFF" : "";

  return <>
    <div className="sticky-conversion" aria-label="Contact Mara Web Solutions">
      {safeWhatsApp && <a className="whatsapp-float" href={"https://wa.me/" + safeWhatsApp} target="_blank" rel="noreferrer" aria-label="Contact Mara Web Solutions on WhatsApp"><span aria-hidden="true">WA</span><b>WhatsApp</b></a>}
      <a className="mobile-contact-cta" href={"/" + locale + "#contact"}>{t.mobile}<span aria-hidden="true">↗</span></a>
    </div>
    {open && <div className="popup-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) dismiss(); }}>
      <section className="exit-popup" role="dialog" aria-modal="true" aria-labelledby="exit-title">
        <button className="popup-close" type="button" onClick={dismiss} aria-label={t.close}>×</button>
        {campaign ? <><div className="eyebrow">MARA / {discount}</div><h2 id="exit-title">{campaign.title}</h2><p>{campaign.description}</p><div className="popup-offer"><span>{t.code}</span><b>{campaign.code}</b><button type="button" onClick={copyCode}>{copied ? t.copied : t.copy}</button></div><Link className="button" href={"/" + locale + "#services"} onClick={dismiss}>{t.explore}<span aria-hidden="true">↗</span></Link></> : !showForm ? <><div className="eyebrow">MARA WEB SOLUTIONS / CONSULTATION</div><h2 id="exit-title">{t.title}</h2><p>{t.body}</p><div className="popup-offer">{t.offer}</div><button className="button" type="button" onClick={() => setShowForm(true)}>{t.cta}<span aria-hidden="true">↗</span></button></> : <><div className="eyebrow">{t.cta}</div><h2 id="exit-title">{t.title}</h2><LeadForm locale={locale} source="exit-intent" /></>}
      </section>
    </div>}
  </>;
}
