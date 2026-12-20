import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://marawebsolutions.com"),
  title: { default: "Mara Web Solutions | Websites & Digital Development", template: "%s | Mara Web Solutions" },
  description: "Mara Web Solutions designs and develops professional websites, ecommerce stores and custom digital solutions for growing businesses.",
  openGraph: { type: "website", siteName: "Mara Web Solutions", title: "Mara Web Solutions", description: "Websites and digital solutions built for business growth." },
  robots: { index: true, follow: true }
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
