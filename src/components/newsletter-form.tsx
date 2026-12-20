"use client";

import { FormEvent, useState } from "react";

const words = {
  en: { title: "A useful note for your digital work.", body: "Occasional website, SEO and product insights. No noise.", email: "Email address", consent: "I agree to receive the Mara Web Solutions newsletter.", button: "Subscribe", sending: "Sending...", done: "Check your inbox to confirm your subscription.", error: "We could not process the subscription. Please try again." },
  al: { title: "Ide të dobishme për punën tuaj digjitale.", body: "Këshilla të herëpashershme për website, SEO dhe produkte.", email: "Adresa e emailit", consent: "Pranoj të marr buletinin e Mara Web Solutions.", button: "Abonohu", sending: "Po dërgohet...", done: "Kontrolloni emailin për të konfirmuar abonimin.", error: "Abonimi nuk u ruajt. Ju lutemi provoni përsëri." },
  it: { title: "Spunti utili per il tuo lavoro digitale.", body: "Ide occasionali su siti, SEO e prodotti digitali.", email: "Indirizzo email", consent: "Acconsento a ricevere la newsletter di Mara Web Solutions.", button: "Iscriviti", sending: "Invio...", done: "Controlla la posta per confermare l'iscrizione.", error: "Non siamo riusciti a elaborare l'iscrizione. Riprova." }
};

export function NewsletterForm({ locale }: { locale: string }) {
  const language = (locale === "al" || locale === "it" ? locale : "en") as keyof typeof words;
  const t = words[language];
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setStatus("sending"); setMessage("");
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, locale: language, consent: values.consent === "true" }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t.error);
      setStatus("done"); setMessage(result.message || t.done); form.reset();
    } catch (cause) { setStatus("error"); setMessage(cause instanceof Error ? cause.message : t.error); }
  }
  return <div className="newsletter-block"><div><h3>{t.title}</h3><p>{t.body}</p></div><form onSubmit={submit}><label className="sr-only" htmlFor={"newsletter-email-" + language}>{t.email}</label><div className="newsletter-fields"><input id={"newsletter-email-" + language} type="email" name="email" required maxLength={190} placeholder={t.email} /><button className="button" disabled={status === "sending"}>{status === "sending" ? t.sending : t.button}<span aria-hidden="true">↗</span></button></div><label className="newsletter-consent"><input type="checkbox" name="consent" value="true" required />{t.consent}</label>{message && <p className={status === "error" ? "form-error" : "form-success"} role="status">{message}</p>}</form></div>;
}
