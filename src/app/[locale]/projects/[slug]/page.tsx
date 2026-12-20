import { notFound } from "next/navigation";
import { projects, locales } from "@/lib/content";
import { SiteHeader } from "@/components/site-header";
export function generateStaticParams(){return locales.flatMap(locale=>projects.map(p=>({locale,slug:p.slug})));}
export default async function ProjectPage({params}:{params:Promise<{locale:string;slug:string}>}) {
 const {locale,slug}=await params;const p=projects.find(x=>x.slug===slug);if(!p||!locales.includes(locale as any))notFound();
 return <><SiteHeader locale={locale}/><main className="shell"><section className="page-hero"><div className="eyebrow">CASE STUDY · {p.category}</div><h1>{p.name}</h1><p>{p.summary} This project is part of the Mara Web Solutions portfolio. Contact us to discuss a similar solution for your business.</p>{p.href&&<a className="button" href={p.href} target="_blank" rel="noreferrer">Visit project ↗</a>}</section><section className="section"><h2>Project overview</h2><p className="section-intro">{p.summary} A detailed case study with verified scope, screenshots, technologies and outcomes will be added after the project assets and facts have been reviewed.</p><a className="button" href={`/${locale}#contact`}>Build something similar ↗</a></section></main></>;
}
export async function generateMetadata({params}:{params:Promise<{locale:string;slug:string}>}){const {slug}=await params;const p=projects.find(x=>x.slug===slug);return {title:p?.name||"Project",description:p?.summary};}
