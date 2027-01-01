import { Suspense } from "react";
import type { Metadata } from "next";
import { SaveSlot } from "@/features/projects/save-slot";
import { Editor } from "@/features/studio/editor";
import { StudioBoundary } from "@/features/studio/studio-boundary";

export const metadata: Metadata = { title: "Finish your strip" };

export default function Page() {
  return (
    <StudioBoundary>
      <Editor
        save={
          <Suspense fallback={null}>
            <SaveSlot />
          </Suspense>
        }
      />
    </StudioBoundary>
  );
}
