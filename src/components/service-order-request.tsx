"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export function ServiceOrderRequest({ locale, slug, title, price, authenticated }: { locale: string; slug: string; title: string; price: number; authenticated: boolean }) {
  const [promoCode, setPromoCode] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const currency = new Intl.NumberFormat(locale === "al" ? "sq-AL" : locale === "it" ? "it-IT" : "en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authenticated) { setMessage(locale === "it" ? "Accedi per richiedere questo servizio." : locale === "al" ? "Hyni në llogari për të kërkuar shërbimin." : "Sign in to request this service."); return; }
    const note = new FormData(event.currentTarget).get("note");
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/account/service-orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ locale, slug, promoCode, note }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not submit the service request.");
      setMessage(result.message + " " + (result.price ? currency.format(result.price) : ""));
      (event.currentTarget as HTMLFormElement).reset(); setPromoCode("");
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : "Could not submit the service request."); }
    finally { setSaving(false); }
  }
  return <section className="service-order-box"><div className="eyebrow">REQUEST / {title}</div><h3>{locale === "it" ? "Richiedi questo servizio" : locale === "al" ? "Kërkoni këtë shërbim" : "Request this service"}</h3><p>{locale === "it" ? "Prezzo di partenza: " : locale === "al" ? "Çmimi fillestar: " : "Starting price: "}{currency.format(price)}. {locale === "it" ? "Confermeremo ambito e disponibilità." : locale === "al" ? "Do të konfirmojmë fushën dhe disponueshmërinë." : "We will confirm scope and availability."}</p>{authenticated ? <form onSubmit={submit}><label>{locale === "it" ? "Codice promozionale (facoltativo)" : locale === "al" ? "Kodi promocional (opsional)" : "Promo code (optional)"}<input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} maxLength={48} /></label><label>{locale === "it" ? "Nota per il team (facoltativo)" : locale === "al" ? "Shënim për ekipin (opsional)" : "Note for the team (optional)"}<textarea name="note" rows={2} maxLength={2000} /></label><button className="button button-small" disabled={saving}>{saving ? "..." : locale === "it" ? "Invia richiesta" : locale === "al" ? "Dërgo kërkesën" : "Send service request"}</button></form> : <p><Link href={"/" + locale + "/login"}>{locale === "it" ? "Accedi" : locale === "al" ? "Hyni në llogari" : "Sign in"}</Link> {locale === "it" ? "per inviare una richiesta. Puoi anche" : locale === "al" ? "për të dërguar kërkesë. Mund të" : "to request it. You can also"} <a href="#service-request">{locale === "it" ? "contattarci senza account." : locale === "al" ? "na kontaktoni pa llogari." : "contact us without an account."}</a></p>}{message && <p role="status" className="form-success">{message}</p>}</section>;
}
