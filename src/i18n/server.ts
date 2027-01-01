import "server-only";
import type { Metadata } from "next";
import { lang } from "next/root-params";
import { toLocale, translator, type Message } from "./translate";

/** For server components. Client components use useT. */
export const getLocale = async () => toLocale(await lang());
export const getT = async () => translator(await getLocale());

export const pageMeta = (title: Message, description?: Message) => async (): Promise<Metadata> => {
  const t = await getT();
  return { title: t(title), ...(description && { description: t(description) }) };
};
