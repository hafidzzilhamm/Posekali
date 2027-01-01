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
      "An online photobooth in your browser. Take photos or upload your own, pick a style, and download a print-ready strip.",
    ),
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
