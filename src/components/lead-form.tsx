"use client";

import { FormEvent, useState } from "react";

const copy = {
  en: { name: "Your name", email: "Email address", company: "Company (optional)", service: "What do you need?", budget: "Estimated budget", description: "Tell us about your project", consent: "I agree to be contacted about this enquiry.", submit: "Send project enquiry", sending: "Sending…", sent: "Thanks. Your enquiry has been saved and the team can follow up.", error: "We could not save your enquiry. Please try again.", select: ["Business website", "Online store", "Custom web application", "WordPress / Elementor help", "SEO and performance", "Something else"] },
  al: { name: "Emri juaj", email: "Adresa e emailit", company: "Kompania (opsionale)", service: "Çfarë ju nevojitet?", budget: "Buxheti i përafërt", description: "Na tregoni për projektin", consent: "Pranoj të kontaktohem për këtë kërkesë.", submit: "Dërgo kërkesën", sending: "Po dërgohet…", sent: "Faleminderit. Kërkesa u ruajt dhe ekipi do t’ju kontaktojë.", error: "Kërkesa nuk u ruajt. Ju lutemi provoni përsëri.", select: ["Website biznesi", "Dyqan online", "Aplikacion web", "Ndihmë WordPress / Elementor", "SEO dhe performancë", "Tjetër"] },
  sq: { name: "Emri juaj", email: "Adresa e emailit", company: "Kompania (opsionale)", service: "Çfarë ju nevojitet?", budget: "Buxheti i përafërt", description: "Na tregoni për projektin", consent: "Pranoj të kontaktohem për këtë kërkesë.", submit: "Dërgo kërkesën", sending: "Po dërgohet…", sent: "Faleminderit. Kërkesa u ruajt dhe ekipi do t’ju kontaktojë.", error: "Kërkesa nuk u ruajt. Ju lutemi provoni përsëri.", select: ["Website biznesi", "Dyqan online", "Aplikacion web", "Ndihmë WordPress / Elementor", "SEO dhe performancë", "Tjetër"] },
  it: { name: "Nome", email: "Indirizzo email", company: "Azienda (facoltativo)", service: "Di cosa hai bisogno?", budget: "Budget indicativo", description: "Raccontaci il progetto", consent: "Acconsento a essere contattato per questa richiesta.", submit: "Invia la richiesta", sending: "Invio…", sent: "Grazie. La richiesta è stata salvata e il team ti ricontatterà.", error: "Non siamo riusciti a salvare la richiesta. Riprova.", select: ["Sito aziendale", "Negozio online", "Applicazione web personalizzata", "Supporto WordPress / Elementor", "SEO e prestazioni", "Altro"] }
};

export function LeadForm({ locale = "en", source = "homepage-contact", service }: { locale?: string; source?: string; service?: string }) {
  const language = (locale === "al" || locale === "sq" || locale === "it" ? locale : "en") as keyof typeof copy;
  const t = copy[language];
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    if (!formElement.reportValidity()) return;
    setState("sending"); setMessage("");
    const payload = Object.fromEntries(new FormData(formElement).entries());
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, locale: language, type: "CUSTOM_PROJECT", source, ...(service ? { service } : {}) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.error);
      setState("sent"); setMessage(t.sent); formElement.reset();
    } catch (err) { setState("error"); setMessage(err instanceof Error ? err.message : t.error); }
  }

  return <form className="lead-form" onSubmit={submit}>
    <div className="form-grid"><label>{t.name}<input name="name" required minLength={2} maxLength={120} autoComplete="name" placeholder={t.name} /></label><label>{t.email}<input name="email" type="email" required maxLength={190} autoComplete="email" placeholder="you@company.com" /></label></div>
    <div className="form-grid"><label>{t.company}<input name="company" maxLength={160} autoComplete="organization" /></label><label>{t.service}<select name="service" defaultValue={service || t.select[0]}>{t.select.map((item) => <option key={item}>{item}</option>)}</select></label></div>
    <label>{t.budget}<select name="budget" defaultValue=""><option value="">—</option><option>Under €1,000</option><option>€1,000–€3,000</option><option>€3,000–€7,500</option><option>€7,500+</option><option>{language === "al" || language === "sq" ? "Nuk jam i sigurt" : language === "it" ? "Da definire" : "Not sure yet"}</option></select></label>
    <label>{t.description}<textarea name="description" rows={4} maxLength={5000} placeholder={language === "it" ? "Qual è il tuo obiettivo?" : language === "al" || language === "sq" ? "Cili është objektivi juaj?" : "What are you trying to build or improve?"} /></label>
    <label className="consent"><input name="consent" type="checkbox" value="true" required />{t.consent}</label>
    <div className="form-trap" aria-hidden="true"><label>Leave this field empty<input name="companyWebsite" tabIndex={-1} autoComplete="off" /></label></div>
    <button className="button" disabled={state === "sending"}>{state === "sending" ? t.sending : t.submit}<span aria-hidden="true">↗</span></button>
    {message && <p className={state === "error" ? "form-error" : "form-success"} role="status">{message}</p>}
  </form>;
}
