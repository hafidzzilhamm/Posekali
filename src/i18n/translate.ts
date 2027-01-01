import { id } from "./id";

export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];
export const LOCALE_COOKIE = "lang";

/** Any interface text. The English wording is the key, and id.ts holds the Indonesian. */
export type Message = keyof typeof id;
export type Translate = (text: Message, vars?: Record<string, string | number | undefined>) => string;

/** Indonesian unless someone chose English. */
export const toLocale = (value: unknown): Locale => (value === "en" ? "en" : "id");

export function translator(locale: Locale): Translate {
  return (text, vars) =>
    (locale === "id" ? id[text] : text).replace(/\{(\w+)\}/g, (slot, name) => String(vars?.[name] ?? slot));
}

/** A failure explained to the person, as opposed to one for the developer console. */
export class Problem extends Error {
  constructor(readonly text: Message) {
    super(text);
  }
}
