import { UploadStudio } from "@/features/upload/upload-studio";
import { StudioBoundary } from "@/features/studio/studio-boundary";
import { pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Upload photos");

export default function Page() {
  return (
    <StudioBoundary>
      <UploadStudio />
    </StudioBoundary>
  );
}
