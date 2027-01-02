import { terms } from "@/features/legal/content";
import { LegalPage } from "@/features/legal/legal-page";
import { pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Terms of use");

export default function Page() {
  return <LegalPage title="Terms of use" sections={terms} />;
}
