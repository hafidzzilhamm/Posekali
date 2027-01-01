import type { Metadata } from "next";
import { Editor } from "@/features/studio/editor";
import { StudioBoundary } from "@/features/studio/studio-boundary";

export const metadata: Metadata = { title: "Finish your strip" };

export default function Page() {
  return (
    <StudioBoundary>
      <Editor />
    </StudioBoundary>
  );
}
