import { AuthPanel } from "@/components/auth-panel";
import { locales, type Locale } from "@/lib/content";
import { notFound } from "next/navigation";

export const metadata = { title: "Reset your password" };
export default async function ResetPasswordPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ token?: string }> }) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!locales.includes(locale as Locale)) notFound();
  const mode = query.token ? "complete-reset" : "request-reset";
  return <AuthPanel mode={mode} locale={locale} token={query.token || ""} />;
}
