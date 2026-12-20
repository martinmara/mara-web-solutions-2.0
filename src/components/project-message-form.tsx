"use client";
import { FormEvent, useState } from "react";

export function ProjectMessageForm({ projectId, locale }: { projectId: string; locale: string }) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (body.trim().length < 1) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/account/projects/" + projectId + "/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to send message.");
      setBody(""); setMessage(locale === "al" ? "Mesazhi u dërgua." : locale === "it" ? "Messaggio inviato." : "Message sent. Refresh to see it in the thread.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to send message."); }
    finally { setBusy(false); }
  }
  return <form className="project-message-form" onSubmit={submit}><label>{locale === "al" ? "Dërgoni mesazh për këtë projekt" : locale === "it" ? "Invia un messaggio sul progetto" : "Send a message about this project"}<textarea required minLength={1} maxLength={5000} rows={3} value={body} onChange={(event) => setBody(event.target.value)} /></label><button className="button button-small" disabled={busy}>{busy ? "…" : locale === "al" ? "Dërgo" : locale === "it" ? "Invia" : "Send message"}</button>{message && <small role="status">{message}</small>}</form>;
}
