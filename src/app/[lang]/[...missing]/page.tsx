import { notFound } from "next/navigation";

/** Sends unknown addresses to not-found.tsx, which needs the language. */
export default function MissingPage() {
  notFound();
}
