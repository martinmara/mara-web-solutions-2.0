"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SaveServiceButton({ locale, slug, initialSaved = false }: { locale: string; slug: string; initialSaved?: boolean }) {
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  async function toggle() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/account/saved-services", { method: saved ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ locale, slug }) });
      const result = await response.json();
      if (response.status === 401) { router.push("/" + locale + "/login"); return; }
      if (!response.ok) throw new Error(result.error || "Could not update saved services.");
      setSaved(!saved); setMessage(result.message || "");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not update saved services."); }
    finally { setBusy(false); }
  }
  return <div className="save-service-wrap"><button type="button" className="save-service-button" onClick={toggle} disabled={busy}>{busy ? "…" : saved ? locale === "al" ? "Ruajtur ✓" : locale === "it" ? "Salvato ✓" : "Saved ✓" : locale === "al" ? "Ruaj shërbimin" : locale === "it" ? "Salva il servizio" : "Save this service"}</button>{message && <small role="status">{message}</small>}</div>;
}
