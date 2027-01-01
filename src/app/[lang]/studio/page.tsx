import { Suspense } from "react";
import { StudioBoundary } from "@/features/studio/studio-boundary";
import { StyleStudio } from "@/features/studio/style-studio";
import { pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Pick a style");

export default function StudioPage() {
  return (
    <StudioBoundary>
      <Suspense>
        <StyleStudio />
      </Suspense>
    </StudioBoundary>
  );
}
