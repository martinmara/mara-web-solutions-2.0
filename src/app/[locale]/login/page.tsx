import { AuthPanel } from "@/components/auth-panel";
import { locales, type Locale } from "@/lib/content";
import { notFound } from "next/navigation";

export const metadata = { title: "Client sign in" };
export default async function LoginPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ verification?: string; reset?: string }> }) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!locales.includes(locale as Locale)) notFound();
  const verification = query.verification === "success" ? "success" : query.verification === "invalid" ? "invalid" : query.reset === "success" ? "success" : "";
  return <AuthPanel mode="login" locale={locale} verification={verification} />;
}
