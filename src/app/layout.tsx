import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import FloatingWA from "@/components/FloatingWA";
import AuthProvider from "@/components/providers/AuthProvider";
import { getSiteSettings } from "@/lib/site-data";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL("https://hakasagroup.com"),
    manifest: "/manifest.json",
    title: {
      default: settings.seo_title,
      template: `%s | ${settings.site_name}`,
    },
    description: settings.seo_description,
    keywords: [
      "jasa pendaftaran merek",
      "konsultan HAKI",
      "jasa shopee mall",
      "jasa tiktok mall",
      "hakasa group",
      "pendaftaran hak cipta",
    ],
    authors: [{ name: settings.site_name }],
    openGraph: {
      title: settings.seo_title,
      description: settings.seo_description,
      url: "https://hakasagroup.com",
      siteName: settings.site_name,
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: `${settings.site_name} Preview`,
        },
      ],
      locale: "id_ID",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seo_title,
      description: settings.seo_description,
      images: ["/og-image.jpg"],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#065f46",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <AuthProvider>{children}</AuthProvider>
        <FloatingWA whatsapp={settings.whatsapp} />
      </body>
    </html>
  );
}
