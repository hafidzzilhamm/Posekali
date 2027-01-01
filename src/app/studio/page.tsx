import { Suspense } from "react";
import type { Metadata } from "next";
import { StudioBoundary } from "@/features/studio/studio-boundary";
import { StyleStudio } from "@/features/studio/style-studio";

export const metadata: Metadata = { title: "Pick a style" };

export default function StudioPage() {
  return (
    <StudioBoundary>
      <Suspense>
        <StyleStudio />
      </Suspense>
    </StudioBoundary>
  );
}
