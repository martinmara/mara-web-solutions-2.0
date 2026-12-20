import { AuthPanel } from "@/components/auth-panel";
import { locales, type Locale } from "@/lib/content";
import { notFound } from "next/navigation";

export const metadata = { title: "Create a client account" };
export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  return <AuthPanel mode="register" locale={locale} />;
}
