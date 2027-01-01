"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { LocaleProvider } from "@/i18n/client";
import type { Locale } from "@/i18n/translate";

export function Providers({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <LocaleProvider value={locale}>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LocaleProvider>
    </ThemeProvider>
  );
}
