"use client";
import { useState } from "react";

export function NotificationPreference({ initialValue, locale }: { initialValue: boolean; locale: string }) {
  const [enabled, setEnabled] = useState(initialValue);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function update(value: boolean) {
    setEnabled(value); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/account/preferences", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ emailNotifications: value }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to update preferences.");
      setMessage(locale === "al" ? "Preferenca u ruajt." : locale === "it" ? "Preferenza salvata." : "Preference saved.");
    } catch (error) {
      setEnabled(!value); setMessage(error instanceof Error ? error.message : "Unable to update preferences.");
    } finally { setBusy(false); }
  }
  return <label className="preference-toggle"><span>{locale === "al" ? "Njoftime me email" : locale === "it" ? "Notifiche email" : "Email notifications"}</span><input type="checkbox" checked={enabled} disabled={busy} onChange={(event) => update(event.target.checked)} /><small role="status">{message}</small></label>;
}
