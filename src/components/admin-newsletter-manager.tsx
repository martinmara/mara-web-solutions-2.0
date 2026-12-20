"use client";

import { useState } from "react";
type Subscriber = { id: string; email: string; locale: string; confirmedAt: string | null; unsubscribedAt: string | null; createdAt: string };
export function AdminNewsletterManager({ initialSubscribers }: { initialSubscribers: Subscriber[] }) {
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  async function toggle(item: Subscriber) {
    setBusyId(item.id); setNotice("");
    try {
      const response = await fetch("/api/admin/newsletter/" + item.id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscribed: Boolean(item.unsubscribedAt) }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update subscriber.");
      setSubscribers((current) => current.map((subscriber) => subscriber.id === item.id ? { ...subscriber, unsubscribedAt: result.subscriber.unsubscribedAt } : subscriber));
      setNotice("Subscriber updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update subscriber."); }
    finally { setBusyId(""); }
  }
  return <div className="admin-manager">{notice && <p className="crm-notice" role="status">{notice}</p>}<div className="admin-record-list">{subscribers.length ? subscribers.map((item) => <article key={item.id}><div><b>{item.email}</b><small>{item.locale.toUpperCase()} / joined {new Date(item.createdAt).toLocaleDateString()}</small></div><span>{!item.confirmedAt ? "PENDING CONFIRMATION" : item.unsubscribedAt ? "UNSUBSCRIBED" : "CONFIRMED"}</span><button className="campaign-active" type="button" disabled={busyId === item.id || !item.confirmedAt} onClick={() => toggle(item)}>{busyId === item.id ? "Saving..." : item.unsubscribedAt ? "Resubscribe" : "Unsubscribe"}</button></article>) : <div className="admin-empty">No newsletter subscribers yet.</div>}</div></div>;
}
