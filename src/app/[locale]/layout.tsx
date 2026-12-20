import { notFound } from "next/navigation";
import { locales } from "@/lib/content";
export function generateStaticParams(){ return locales.map(locale=>({locale})); }
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}) {
  const {locale}=await params; if(!locales.includes(locale as any)) notFound();
  return <div lang={locale}>{children}</div>;
}
