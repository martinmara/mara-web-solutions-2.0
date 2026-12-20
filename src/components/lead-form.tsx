"use client";
import { FormEvent, useState } from "react";

export function LeadForm({ locale = "en" }: { locale?: string }) {
  const [state, setState] = useState<"idle"|"sending"|"sent"|"error">("idle");
  const [message, setMessage] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState("sending"); setMessage("");
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const payload = Object.fromEntries(form.entries());
    try {
      const res = await fetch("/api/leads", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({...payload, locale, type:"CUSTOM_PROJECT"}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send your request.");
      setState("sent"); setMessage(locale==="sq"?"Faleminderit! Kërkesa u dërgua.":locale==="it"?"Grazie! La richiesta è stata inviata.":"Thanks! Your request has been sent.");
      formElement.reset();
    } catch (err) { setState("error"); setMessage(err instanceof Error?err.message:"Something went wrong."); }
  }
  return <form className="lead-form" onSubmit={submit}>
    <div className="form-grid"><label>Your name<input name="name" required minLength={2} placeholder="Your name"/></label><label>Email address<input name="email" type="email" required placeholder="you@company.com"/></label></div>
    <div className="form-grid"><label>What do you need?<select name="service"><option>Business website</option><option>Online store</option><option>Custom web application</option><option>WordPress / Elementor help</option><option>SEO and performance</option><option>Something else</option></select></label><label>Estimated budget<select name="budget"><option>Not sure yet</option><option>Under €100</option><option>€100–€500</option><option>€500–€1,500</option><option>€1,500+</option></select></label></div>
    <label>Tell us a little about your project<textarea name="description" rows={4} placeholder="What are you trying to build or improve?"/></label>
    <label className="consent"><input name="consent" type="checkbox" value="true" required/> I agree to be contacted about this enquiry.</label>
    <button className="button" disabled={state==="sending"}>{state==="sending"?"Sending…":"Send project enquiry ↗"}</button>
    {message && <p className={state==="error"?"form-error":"form-success"} role="status">{message}</p>}
  </form>;
}
