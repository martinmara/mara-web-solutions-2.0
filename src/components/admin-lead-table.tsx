"use client";

import { useMemo, useState } from "react";

type Lead = { id: string; name: string; email: string; phone: string | null; company: string | null; service: string | null; budget: string | null; source: string | null; status: string; priority: number; internalNotes: string | null; followUpAt: string | null; createdAt: string };
const statuses = ["NEW", "CONTACTED", "IN_DISCUSSION", "WON", "LOST"];

export function AdminLeadTable({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [saving, setSaving] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const filtered = useMemo(() => leads.filter((lead) => (filter === "ALL" || lead.status === filter) && [lead.name, lead.email, lead.company, lead.service, lead.source].filter(Boolean).join(" ").toLowerCase().includes(query.toLowerCase())), [leads, query, filter]);

  async function save(id: string, formData: FormData) {
    setSaving(id); setNotice("");
    const payload = {
      status: String(formData.get("status")),
      priority: Number(formData.get("priority")),
      followUpAt: String(formData.get("followUpAt") || ""),
      internalNotes: String(formData.get("internalNotes") || "")
    };
    try {
      const response = await fetch("/api/admin/leads/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update lead.");
      setLeads(current => current.map((lead) => lead.id === id ? { ...lead, ...payload, followUpAt: payload.followUpAt || null, internalNotes: payload.internalNotes || null } : lead));
      setNotice("Lead updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update lead."); }
    finally { setSaving(null); }
  }

  return <div className="crm-table-wrap">
    <div className="crm-toolbar"><label><span>Search leads</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, email, service…" /></label><label><span>Status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="ALL">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label><span className="crm-count">{filtered.length} leads</span></div>
    {notice && <p className="crm-notice" role="status">{notice}</p>}
    {filtered.length ? <div className="crm-list">{filtered.map((lead) => <details className="crm-lead" key={lead.id}><summary><span className="crm-lead-name"><b>{lead.name}</b><small>{lead.email}{lead.company ? " · " + lead.company : ""}</small></span><span className="crm-lead-service">{lead.service || "General enquiry"}</span><span className={"status-pill status-" + lead.status.toLowerCase()}>{lead.status.replaceAll("_", " ")}</span><span className="crm-lead-source">{lead.source || "website"}</span><time>{new Date(lead.createdAt).toLocaleDateString()}</time></summary>
      <form className="crm-edit" action={(formData) => save(lead.id, formData)}><div className="crm-edit-grid"><label>Status<select name="status" defaultValue={lead.status}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label><label>Priority<select name="priority" defaultValue={lead.priority}><option value="0">Normal</option><option value="1">High</option><option value="2">Urgent</option></select></label><label>Follow-up date<input name="followUpAt" type="date" defaultValue={lead.followUpAt ? lead.followUpAt.slice(0, 10) : ""} /></label><label>Phone<input value={lead.phone || ""} readOnly /></label><label>Budget<input value={lead.budget || ""} readOnly /></label></div><label>Internal notes<textarea name="internalNotes" defaultValue={lead.internalNotes || ""} rows={3} maxLength={5000} /></label><button className="button button-small" disabled={saving === lead.id}>{saving === lead.id ? "Saving…" : "Save lead"}</button></form>
    </details>)}</div> : <div className="admin-empty">No leads match this filter.</div>}
  </div>;
}
