import { SiteHeader } from "@/components/site-header";
import { StudioSteps } from "@/features/studio/steps";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="pt-20">
        <StudioSteps />
        {children}
      </main>
    </>
  );
}
