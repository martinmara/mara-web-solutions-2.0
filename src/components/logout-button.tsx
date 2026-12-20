"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton({ locale }: { locale: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    try { await fetch("/api/auth/logout", { method: "POST" }); } finally { router.push("/" + locale + "/login"); router.refresh(); }
  }
  return <button className="dashboard-logout" type="button" onClick={logout} disabled={busy}>{busy ? "…" : locale === "al" ? "Dil" : locale === "it" ? "Esci" : "Sign out"}</button>;
}
