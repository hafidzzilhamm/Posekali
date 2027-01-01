import { Suspense } from "react";
import { SaveSlot } from "@/features/projects/save-slot";
import { DownloadSlot } from "@/features/studio/download-slot";
import { Editor } from "@/features/studio/editor";
import { StudioBoundary } from "@/features/studio/studio-boundary";
import { pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Finish your strip");

export default function Page() {
  return (
    <StudioBoundary>
      <Editor
        save={
          <Suspense fallback={null}>
            <SaveSlot />
          </Suspense>
        }
        download={
          <Suspense fallback={null}>
            <DownloadSlot />
          </Suspense>
        }
      />
    </StudioBoundary>
  );
}
