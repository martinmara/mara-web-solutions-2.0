import { notFound } from "next/navigation";
import { services, locales } from "@/lib/content";
import { SiteHeader } from "@/components/site-header";
export function generateStaticParams(){return locales.flatMap(locale=>services.map(s=>({locale,slug:s.slug})));}
export default async function ServicePage({params}:{params:Promise<{locale:string;slug:string}>}) {
 const {locale,slug}=await params; const s=services.find(x=>x.slug===slug); if(!s||!locales.includes(locale as any))notFound();
 return <><SiteHeader locale={locale}/><main className="shell"><section className="page-hero"><div className="eyebrow">MARA WEB SOLUTIONS · SERVICES</div><h1>{s.title} for businesses ready to grow.</h1><p>{s.description} We start by understanding your goals, then recommend a practical solution, clear scope and next steps.</p><a className="button" href={`/${locale}#contact`}>Discuss your project ↗</a></section><section className="section"><h2>A clear process, from idea to launch.</h2><div className="service-grid">{["Discovery and requirements","Design and development","Testing and refinement","Launch and ongoing support"].map((x,i)=><article className="service-card" key={x}><div className="eyebrow">0{i+1}</div><h3>{x}</h3><p>Work together through a transparent process with agreed deliverables and communication.</p></article>)}</div></section></main></>;
}
export async function generateMetadata({params}:{params:Promise<{locale:string;slug:string}>}){const {slug}=await params;const s=services.find(x=>x.slug===slug);return {title:s?.title||"Services",description:s?.description};}
