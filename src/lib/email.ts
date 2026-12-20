import { Resend } from "resend";

type EmailInput = { to: string | string[]; subject: string; text: string; html: string };

export async function sendEmail(input: EmailInput) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) return { sent: false as const, reason: "not-configured" as const };
  const resend = new Resend(key);
  const result = await resend.emails.send({ from, to: input.to, subject: input.subject, text: input.text, html: input.html });
  if (result.error) return { sent: false as const, reason: "provider-error" as const };
  return { sent: true as const, id: result.data?.id };
}

export async function sendAutomation(event: string, payload: Record<string, unknown>) {
  const endpoint = process.env.N8N_WEBHOOK_URL;
  if (!endpoint) return { sent: false as const, reason: "not-configured" as const };
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(process.env.N8N_WEBHOOK_SECRET ? { "x-mara-webhook-secret": process.env.N8N_WEBHOOK_SECRET } : {}) },
      body: JSON.stringify({ event, payload, occurredAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    return response.ok ? { sent: true as const } : { sent: false as const, reason: "provider-error" as const };
  } catch { return { sent: false as const, reason: "provider-error" as const }; }
}

export async function notifyAdmin(subject: string, text: string) {
  const to = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  if (!to) return { sent: false as const, reason: "not-configured" as const };
  return sendEmail({ to, subject, text, html: '<div style="font:15px/1.6 Arial,sans-serif;white-space:pre-wrap">' + escapeHtml(text) + '</div>' });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] || char);
}