"use client";

import { useState } from "react";
type UserRow = { id: string; name: string; email: string; active: boolean; emailVerifiedAt: string | null; createdAt: string; roles: { role: { name: string } }[] };
export function AdminUserManager({ initialUsers }: { initialUsers: UserRow[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  async function toggle(user: UserRow) {
    setBusy(user.id); setNotice("");
    try {
      const response = await fetch("/api/admin/users/" + user.id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !user.active }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update account.");
      setUsers((current) => current.map((item) => item.id === user.id ? { ...item, active: result.user.active } : item)); setNotice("Account access updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update account."); }
    finally { setBusy(""); }
  }
  return <div className="admin-manager">{notice && <p className="crm-notice" role="status">{notice}</p>}<div className="admin-record-list">{users.length ? users.map((user) => <article key={user.id}><div><b>{user.name}</b><small>{user.email} / joined {new Date(user.createdAt).toLocaleDateString()}</small></div><span>{user.roles.map((link) => link.role.name).join(", ")} / {user.emailVerifiedAt ? "VERIFIED" : "UNVERIFIED"}</span><button type="button" className={user.active ? "campaign-active" : "campaign-inactive"} disabled={busy === user.id} onClick={() => toggle(user)}>{busy === user.id ? "Saving..." : user.active ? "Disable access" : "Enable access"}</button></article>) : <div className="admin-empty">No customer accounts yet.</div>}</div></div>;
}
