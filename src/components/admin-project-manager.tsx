"use client";

import { FormEvent, useState } from "react";
type Project = { id: string; slug: string; name: string; category: string; summary: string; description: string; websiteUrl: string | null; technologies: unknown; challenge: string | null; solution: string | null; outcome: string | null; metaTitle: string | null; metaDescription: string | null; featured: boolean; published: boolean; image: string | null; images: { url: string; kind: string }[] };
const empty = { slug: "", name: "", category: "", summary: "", description: "", websiteUrl: "", technologies: "", challenge: "", solution: "", outcome: "", metaTitle: "", metaDescription: "", desktopImage: "", mobileImage: "", featured: false, published: false };
export function AdminProjectManager({ initialProjects }: { initialProjects: Project[] }) {
  const [projects, setProjects] = useState(initialProjects);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  function payload(values: Record<string, FormDataEntryValue>) {
    return { ...values, websiteUrl: values.websiteUrl || null, technologies: String(values.technologies || "").split(",").map((item) => item.trim()).filter(Boolean), challenge: values.challenge || null, solution: values.solution || null, outcome: values.outcome || null, metaTitle: values.metaTitle || null, metaDescription: values.metaDescription || null, featured: values.featured === "on", published: values.published === "on" };
  }
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/admin/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload(Object.fromEntries(new FormData(form).entries()))) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create project.");
      setProjects((current) => [result.project, ...current]); form.reset(); setNotice("Project created.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not create project."); }
    finally { setBusy(false); }
  }
  async function update(id: string, formData: FormData) {
    setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/admin/projects/" + id, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload(Object.fromEntries(formData.entries()))) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update project.");
      setProjects((current) => current.map((item) => item.id === id ? result.project : item)); setNotice("Project updated.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not update project."); }
    finally { setBusy(false); }
  }
  function editor(project?: Project) {
    const technologies = Array.isArray(project?.technologies) ? project.technologies.join(", ") : "";
    const desktop = project?.images.find((item) => item.kind === "desktop")?.url || project?.image || "";
    const mobile = project?.images.find((item) => item.kind === "mobile")?.url || "";
    return <><div className="admin-form-grid">
      {project ? null : <label>Slug<input name="slug" required pattern="[a-z0-9-]+" maxLength={160} /> </label>}
      <label>Project name<input name="name" required defaultValue={project?.name || ""} /></label><label>Category<input name="category" required defaultValue={project?.category || ""} /></label><label className="admin-full">Summary<input name="summary" required defaultValue={project?.summary || ""} /></label><label className="admin-full">Case study description<textarea name="description" required rows={3} defaultValue={project?.description || ""} /></label><label>Live website URL<input name="websiteUrl" type="url" defaultValue={project?.websiteUrl || ""} /></label><label>Technologies (comma separated)<input name="technologies" defaultValue={technologies} /></label><label>Challenge<textarea name="challenge" rows={2} defaultValue={project?.challenge || ""} /></label><label>Solution<textarea name="solution" rows={2} defaultValue={project?.solution || ""} /></label><label className="admin-full">Outcome<textarea name="outcome" rows={2} defaultValue={project?.outcome || ""} /></label><label>Desktop screenshot URL<input name="desktopImage" defaultValue={desktop} placeholder="/uploads/project-desktop.webp" /></label><label>Mobile screenshot URL<input name="mobileImage" defaultValue={mobile} placeholder="/uploads/project-mobile.webp" /></label><label>SEO title<input name="metaTitle" defaultValue={project?.metaTitle || ""} /></label><label>SEO description<input name="metaDescription" defaultValue={project?.metaDescription || ""} /></label><label className="admin-check"><input type="checkbox" name="featured" defaultChecked={project?.featured || false} />Featured</label><label className="admin-check"><input type="checkbox" name="published" defaultChecked={project?.published || false} />Published</label></div></>;
  }
  return <div className="admin-manager"><form className="admin-create-form" onSubmit={create}><div className="admin-form-title"><b>Add portfolio project</b><span>Use approved screenshots and factual case study details.</span></div>{editor()}<button className="button button-small" disabled={busy}>Create project</button></form>{notice && <p className="crm-notice" role="status">{notice}</p>}<div className="service-admin-list">{projects.map((project) => <details className="service-admin-item" key={project.id}><summary><b>{project.name}</b><span>/{project.slug}</span><em>{project.published ? "Published" : "Draft"}</em><strong>{project.featured ? "Featured" : ""}</strong></summary><form action={(formData) => update(project.id, formData)}>{editor(project)}<button className="button button-small" disabled={busy}>Save project</button></form></details>)}</div></div>;
}
