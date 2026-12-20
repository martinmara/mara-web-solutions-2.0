"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type Mode = "login" | "register" | "request-reset" | "complete-reset";
const words = {
  en: { login: "Sign in", register: "Create an account", request: "Reset your password", complete: "Choose a new password", name: "Your name", email: "Email address", password: "Password (12 characters minimum)", submit: "Continue", loading: "Please wait…", noAccount: "New to Mara Web Solutions?", create: "Create an account", hasAccount: "Already have an account?", signIn: "Sign in", forgot: "Forgot password?", sent: "Check your email for the next step.", invalid: "Please check the details and try again.", verified: "Your email is verified. You can now sign in.", invalidLink: "That verification link has expired or is invalid.", resetLink: "Enter the email address on your account.", resend: "Send a new verification email", home: "Back to home" },
  al: { login: "Hyni në llogari", register: "Krijoni llogari", request: "Rivendosni fjalëkalimin", complete: "Vendosni fjalëkalim të ri", name: "Emri juaj", email: "Adresa e emailit", password: "Fjalëkalimi (të paktën 12 karaktere)", submit: "Vazhdo", loading: "Ju lutemi prisni…", noAccount: "Nuk keni llogari?", create: "Krijoni llogari", hasAccount: "Keni llogari?", signIn: "Hyni në llogari", forgot: "Keni harruar fjalëkalimin?", sent: "Kontrolloni emailin për hapin e radhës.", invalid: "Kontrolloni të dhënat dhe provoni përsëri.", verified: "Emaili u verifikua. Tani mund të hyni në llogari.", invalidLink: "Lidhja ka skaduar ose nuk është e vlefshme.", resetLink: "Shkruani emailin e llogarisë suaj.", resend: "Dërgo email të ri verifikimi", home: "Kthehu në krye" },
  it: { login: "Accedi", register: "Crea un account", request: "Reimposta la password", complete: "Scegli una nuova password", name: "Nome", email: "Indirizzo email", password: "Password (almeno 12 caratteri)", submit: "Continua", loading: "Attendi…", noAccount: "Non hai un account?", create: "Crea un account", hasAccount: "Hai già un account?", signIn: "Accedi", forgot: "Password dimenticata?", sent: "Controlla la tua email per il prossimo passaggio.", invalid: "Controlla i dati e riprova.", verified: "Email verificata. Ora puoi accedere.", invalidLink: "Il link di verifica è scaduto o non è valido.", resetLink: "Inserisci l’indirizzo email del tuo account.", resend: "Invia un’altra email di verifica", home: "Torna alla home" }
};

export function AuthPanel({ mode, locale, token = "", verification = "" }: { mode: Mode; locale: string; token?: string; verification?: string }) {
  const language = (locale === "al" || locale === "it" ? locale : "en") as keyof typeof words;
  const t = words[language];
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(verification === "success" ? t.verified : verification === "invalid" ? t.invalidLink : "");
  const [tone, setTone] = useState<"error" | "success">(verification === "success" ? "success" : "error");
  const [needsVerify, setNeedsVerify] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const fields = Object.fromEntries(new FormData(form).entries());
    let endpoint = "/api/auth/login";
    const payload: Record<string, unknown> = { ...fields, locale: language };
    if (mode === "register") endpoint = "/api/auth/register";
    if (mode === "request-reset") endpoint = "/api/auth/password-reset/request";
    if (mode === "complete-reset") { endpoint = "/api/auth/password-reset/complete"; payload.token = token; }
    setBusy(true); setMessage(""); setNeedsVerify(false);
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error || t.invalid);
        setNeedsVerify(response.status === 403 && mode === "login");
        setTone("error");
      } else if (mode === "login") {
        router.push(result.isAdmin ? "/admin" : "/" + language + "/dashboard");
        router.refresh();
      } else {
        setTone("success");
        setMessage(result.message || t.sent);
        if (mode === "complete-reset") window.setTimeout(() => router.push("/" + language + "/login?reset=success"), 800);
      }
    } catch { setTone("error"); setMessage(t.invalid); }
    finally { setBusy(false); }
  }

  async function resendVerification() {
    const form = document.querySelector<HTMLFormElement>(".auth-form");
    const email = new FormData(form || undefined).get("email");
    if (typeof email !== "string") return;
    setBusy(true);
    try {
      const response = await fetch("/api/auth/resend-verification", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, locale: language }) });
      const result = await response.json();
      setMessage(result.message || result.error || t.sent); setTone(response.ok ? "success" : "error");
    } catch { setMessage(t.invalid); setTone("error"); }
    finally { setBusy(false); }
  }

  const title = mode === "login" ? t.login : mode === "register" ? t.register : mode === "request-reset" ? t.request : t.complete;
  return <main className="auth-page"><section className="auth-card"><Link href={"/" + language} className="auth-brand">MARA / WEB SOLUTIONS</Link><div className="eyebrow">CLIENT PORTAL / {language.toUpperCase()}</div><h1>{title}</h1>
    {mode === "request-reset" && <p className="auth-intro">{t.resetLink}</p>}
    <form className="auth-form" onSubmit={submit}>
      {mode === "register" && <label>{t.name}<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label>}
      {(mode === "login" || mode === "register" || mode === "request-reset") && <label>{t.email}<input name="email" required type="email" maxLength={190} autoComplete="email" /></label>}
      {(mode === "login" || mode === "register" || mode === "complete-reset") && <label>{t.password}<input name="password" required type="password" minLength={mode === "login" ? 1 : 12} maxLength={200} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>}
      <button className="button" disabled={busy}>{busy ? t.loading : t.submit}<span aria-hidden="true">↗</span></button>
      {message && <p className={tone === "error" ? "form-error" : "form-success"} role="status">{message}</p>}
      {needsVerify && <button type="button" className="auth-text-button" disabled={busy} onClick={resendVerification}>{t.resend}</button>}
    </form>
    <div className="auth-links">
      {mode === "login" && <><Link href={"/" + language + "/reset-password"}>{t.forgot}</Link><p>{t.noAccount} <Link href={"/" + language + "/register"}>{t.create}</Link></p></>}
      {mode === "register" && <p>{t.hasAccount} <Link href={"/" + language + "/login"}>{t.signIn}</Link></p>}
      {(mode === "request-reset" || mode === "complete-reset") && <Link href={"/" + language + "/login"}>{t.signIn}</Link>}
      <Link href={"/" + language}>{t.home}</Link>
    </div>
  </section></main>;
}
