"use client";

import { FormEvent, useState } from "react";

type Service = { id: string; slug: string; locale: string; title: string; category: string; summary: string; description: string; priceFrom: number | null; turnaround: string | null; published: boolean };
const blank = { slug: "", locale: "en", title: "", category: "Website", summary: "", description: "", priceFrom: "", turnaround: "", published: false };

export function AdminServiceManager({ initialServices }: { initialServices: Service[] }) {
  const [services, setServices] = useState(initialServices);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const payload = { ...data, published: data.published === "on", priceFrom: data.priceFrom ? Number(data.priceFrom) : null };
    try {
      const response = await fetch("/api/admin/services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create service.");
      setServices((current) => [result.service, ...current]); form.reset(); setNotice("Service created.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not create service."); }
    finally { setBusy(false); }
  }
  async function update(id: string, formData: FormData) {
    setBusy(true); setNotice("");
    const values = Object.fromEntries(formData.entries());
    const payload = { ...values, published: values.published === "on", priceFrom: values.priceFrom ? Number(values.priceFrom) : null };
    try {
      const response = await fetch("/api/admin/services/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update service.");
      setServices((current) => current.map((service) => service.id === id ? result.service : service)); setNotice("Service updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update service."); }
    finally { setBusy(false); }
  }

  return <div className="admin-manager">
    <form className="admin-create-form" onSubmit={create}><div className="admin-form-title"><b>Create a service</b><span>Prices and page copy are stored in the database.</span></div><div className="admin-form-grid"><label>Slug<input name="slug" required pattern="[a-z0-9-]+" maxLength={120} /></label><label>Language<select name="locale"><option value="en">English</option><option value="al">Albanian</option><option value="it">Italian</option></select></label><label>Title<input name="title" required maxLength={180} /></label><label>Category<input name="category" required maxLength={80} /></label><label>Starting price (€)<input name="priceFrom" type="number" min="0" step="0.01" /></label><label>Turnaround<input name="turnaround" maxLength={120} /></label><label className="admin-full">Summary<input name="summary" required maxLength={1000} /></label><label className="admin-full">Description<textarea name="description" required rows={3} /></label><label className="admin-check"><input name="published" type="checkbox" />Published</label></div><button className="button button-small" disabled={busy}>{busy ? "Saving…" : "Create service"}</button></form>
    {notice && <p className="crm-notice" role="status">{notice}</p>}
    <div className="service-admin-list">{services.map((service) => <details className="service-admin-item" key={service.id}><summary><b>{service.title}</b><span>/{service.locale}/{service.slug}</span><em>{service.published ? "Published" : "Draft"}</em><strong>{service.priceFrom === null ? "Scoped" : "€" + Number(service.priceFrom).toFixed(0)}</strong></summary><form action={(formData) => update(service.id, formData)}><div className="admin-form-grid"><label>Title<input name="title" defaultValue={service.title} required /></label><label>Category<input name="category" defaultValue={service.category} required /></label><label>Starting price (€)<input name="priceFrom" type="number" min="0" step="0.01" defaultValue={service.priceFrom ?? ""} /></label><label>Turnaround<input name="turnaround" defaultValue={service.turnaround || ""} /></label><label className="admin-full">Summary<input name="summary" defaultValue={service.summary} required /></label><label className="admin-full">Description<textarea name="description" defaultValue={service.description} required rows={3} /></label><label className="admin-check"><input type="checkbox" name="published" defaultChecked={service.published} />Published</label></div><button className="button button-small" disabled={busy}>Save changes</button></form></details>)}</div>
  </div>;
}
