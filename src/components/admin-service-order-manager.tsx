"use client";

import { useState } from "react";
type Order = { id: string; status: string; agreedPrice: number | null; createdAt: string; service: { title: string }; user: { name: string; email: string } | null };
export function AdminServiceOrderManager({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  async function update(id: string, status: string) {
    setBusy(id); setNotice("");
    try {
      const response = await fetch("/api/admin/orders/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update order.");
      setOrders((current) => current.map((order) => order.id === id ? { ...order, status: result.status } : order)); setNotice("Order status updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update order."); }
    finally { setBusy(""); }
  }
  return <div className="admin-manager">{notice && <p className="crm-notice" role="status">{notice}</p>}<div className="admin-record-list">{orders.length ? orders.map((order) => <article key={order.id}><div><b>{order.service.title}</b><small>{order.user?.name || "Customer"} / {order.user?.email || "Account removed"} / {order.agreedPrice === null ? "Quote pending" : "EUR " + Number(order.agreedPrice).toFixed(2)}</small></div><select aria-label={"Status for " + order.service.title} value={order.status} disabled={busy === order.id} onChange={(event) => update(order.id, event.target.value)}><option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="DELIVERED">Delivered</option><option value="CANCELLED">Cancelled</option></select><time>{new Date(order.createdAt).toLocaleDateString()}</time></article>) : <div className="admin-empty">No service requests yet.</div>}</div></div>;
}
