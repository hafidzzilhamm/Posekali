import { privacy } from "@/features/legal/content";
import { LegalPage } from "@/features/legal/legal-page";
import { pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Privacy policy");

export default function Page() {
  return <LegalPage title="Privacy policy" sections={privacy} />;
}
