import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import { site } from "@/config/site";
import { getLocale, getT } from "@/i18n/server";
import { locales } from "@/i18n/translate";
import { fontVariables } from "./fonts";
import "./globals.css";

export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: `${site.name}: ${t("online photobooth")}`, template: `%s | ${site.name}` },
    description: t(
      "Make your own photo strip on a phone or laptop. Use the camera or photos you already have, pick a style, and download it. Free.",
    ),
    // Vercel fills in the site's address by itself. Link previews need full addresses elsewhere too.
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    // Title and description are taken from each page.
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: (await getLocale()) === "id" ? "id_ID" : "en_US",
      images: {
        url: "/link-preview.jpg",
        width: 1200,
        height: 630,
        alt: t("Three photo strips of a cat and a dog, each in a different frame"),
      },
    },
  };
}

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef0fb" },
    { media: "(prefers-color-scheme: dark)", color: "#151833" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={fontVariables} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="antialiased">
        <Providers locale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
