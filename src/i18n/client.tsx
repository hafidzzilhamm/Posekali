"use client";

import { createContext, useContext, useMemo } from "react";
import { translator, type Locale } from "./translate";

const LocaleContext = createContext<Locale>("id");

export const LocaleProvider = LocaleContext.Provider;
export const useLocale = () => useContext(LocaleContext);

export function useT() {
  const locale = useLocale();
  return useMemo(() => translator(locale), [locale]);
}
