import { CameraStudio } from "@/features/camera/camera-studio";
import { StudioBoundary } from "@/features/studio/studio-boundary";
import { pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Take photos");

export default function Page() {
  return (
    <StudioBoundary>
      <CameraStudio />
    </StudioBoundary>
  );
}
