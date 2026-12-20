"use client";

import { FormEvent, useState } from "react";

type Offer = { id: string; title: string; slug: string; discountType: string; discountValue: number; startsAt: string; endsAt: string; active: boolean; firstTimeOnly: boolean; popupEnabled: boolean; maxRedemptions: number | null; redemptions: number; codes: { id: string; code: string; active: boolean; redemptions: number; maxRedemptions: number | null }[] };
export function AdminOfferManager({ initialOffers }: { initialOffers: Offer[] }) {
  const [offers, setOffers] = useState(initialOffers);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const payload = { ...values, maxRedemptions: values.maxRedemptions ? Number(values.maxRedemptions) : null, firstTimeOnly: values.firstTimeOnly === "on", popupEnabled: values.popupEnabled === "on", active: values.active === "on" };
    try {
      const response = await fetch("/api/admin/offers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create offer.");
      setOffers((current) => [result.offer, ...current]); form.reset(); setNotice("Campaign created.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not create offer."); }
    finally { setBusy(false); }
  }
  async function toggle(offer: Offer) {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/offers/" + offer.id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !offer.active }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update offer.");
      setOffers((current) => current.map((item) => item.id === offer.id ? result.offer : item)); setNotice("Campaign updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update offer."); }
    finally { setBusy(false); }
  }

  return <div className="admin-manager"><form className="admin-create-form" onSubmit={create}><div className="admin-form-title"><b>Create campaign</b><span>Codes are validated against active dates and redemption limits.</span></div><div className="admin-form-grid"><label>Campaign slug<input name="slug" required pattern="[a-z0-9-]+" maxLength={120} /></label><label>Offer title<input name="title" required maxLength={180} /></label><label className="admin-full">Description<textarea name="description" required rows={2} /></label><label>Discount type<select name="discountType"><option value="PERCENT">Percent</option><option value="FIXED">Fixed amount (€)</option></select></label><label>Discount value<input name="discountValue" type="number" required min="0.01" step="0.01" /></label><label>Promo code<input name="code" required maxLength={48} pattern="[A-Za-z0-9-]+" /></label><label>Maximum redemptions<input name="maxRedemptions" type="number" min="1" /></label><label>Starts at<input name="startsAt" type="datetime-local" required /></label><label>Ends at<input name="endsAt" type="datetime-local" required /></label><label className="admin-check"><input name="firstTimeOnly" type="checkbox" />First-time customers only</label><label className="admin-check"><input name="popupEnabled" type="checkbox" />Show campaign popup</label><label className="admin-check"><input name="active" type="checkbox" />Activate now</label></div><button className="button button-small" disabled={busy}>{busy ? "Saving…" : "Create campaign"}</button></form>
    {notice && <p className="crm-notice" role="status">{notice}</p>}
    <div className="offer-admin-list">{offers.length ? offers.map((offer) => <article key={offer.id}><div><div className="eyebrow">{offer.discountType === "PERCENT" ? Number(offer.discountValue) + "% OFF" : "€" + Number(offer.discountValue) + " OFF"}</div><h3>{offer.title}</h3><p>{offer.codes.map((code) => code.code).join(", ") || "No code"} · {offer.redemptions}{offer.maxRedemptions ? " / " + offer.maxRedemptions : ""} redemptions</p><small>{new Date(offer.startsAt).toLocaleString()} — {new Date(offer.endsAt).toLocaleString()}</small></div><button type="button" className={offer.active ? "campaign-active" : "campaign-inactive"} onClick={() => toggle(offer)} disabled={busy}>{offer.active ? "Deactivate" : "Activate"}</button></article>) : <div className="admin-empty">No campaigns have been created.</div>}</div>
  </div>;
}
