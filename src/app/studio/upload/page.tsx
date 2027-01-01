import type { Metadata } from "next";
import { UploadStudio } from "@/features/upload/upload-studio";
import { StudioBoundary } from "@/features/studio/studio-boundary";

export const metadata: Metadata = { title: "Upload photos" };

export default function Page() {
  return (
    <StudioBoundary>
      <UploadStudio />
    </StudioBoundary>
  );
}
