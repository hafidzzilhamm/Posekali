import type { Metadata } from "next";
import { CameraStudio } from "@/features/camera/camera-studio";
import { StudioBoundary } from "@/features/studio/studio-boundary";

export const metadata: Metadata = { title: "Take photos" };

export default function Page() {
  return (
    <StudioBoundary>
      <CameraStudio />
    </StudioBoundary>
  );
}
