import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";
import WhatsAppButton from "@/components/WhatsAppButton";
import CookieBanner from "@/components/CookieBanner";
import SiteAnalytics from "@/components/SiteAnalytics";
import Footer from "@/components/layout/Footer";

// Názvy premenných ostali z pôvodných písiem (Antonio, Geist), používa ich celý web.
const displayFont = Bebas_Neue({
  variable: "--font-antonio",
  subsets: ["latin", "latin-ext"],
  weight: "400",
  display: "swap",
});

const bodyFont = Inter({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://goolvia.com"),
  title: "GOOLVIA — Zaži To Naživo",
  description: "Nájdeme ti najlacnejšiu cestu na zápas, a to zadarmo. Let, hotel aj vstupenka na jednom mieste.",
  openGraph: {
    title: "GOOLVIA — Zaži To Naživo",
    description: "Nájdeme ti najlacnejšiu cestu na zápas, a to zadarmo.",
    images: [{ url: "/stadium.avif", width: 1200, height: 630, alt: "Goolvia — futbalové výlety" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GOOLVIA — Zaži To Naživo",
    description: "Nájdeme ti najlacnejšiu cestu na zápas, a to zadarmo.",
    images: ["/stadium.avif"],
  },
  other: {
    "impact-site-verification": "180e4075-3a5c-4974-a052-4681a1a8167b",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sk" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        {children}
        <Footer />
        <WhatsAppButton />
        <CookieBanner />
        <SiteAnalytics />
      </body>
    </html>
  );
}
