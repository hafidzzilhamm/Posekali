import { prepareImage, type PreparedImage } from "@/features/studio/prepare-image";
import type { Translate } from "@/i18n/translate";

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FILE_MB = 25;
export const MAX_FILES = 24;

/** Returns why a file can't be used, or null if it can. */
export function rejectReason(file: { name: string; type: string; size: number }, t: Translate): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return t("{name} isn't a JPG, PNG, or WebP image.", { name: file.name });
  if (file.size > MAX_FILE_MB * 1024 * 1024) return t("{name} is larger than {max} MB.", { name: file.name, max: MAX_FILE_MB });
  if (file.size === 0) return t("{name} is empty.", { name: file.name });
  return null;
}

/** Validates and decodes files one at a time, to keep memory use low on phones. */
export async function readFiles(files: File[], room: number, t: Translate) {
  const images: PreparedImage[] = [];
  const problems: string[] = [];
  for (const file of files) {
    if (images.length >= room) {
      problems.push(t("You can add up to {max} photos. The rest were skipped.", { max: MAX_FILES }));
      break;
    }
    const reason = rejectReason(file, t);
    if (reason) {
      problems.push(reason);
      continue;
    }
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      images.push(await prepareImage(bitmap, bitmap.width, bitmap.height));
      bitmap.close();
    } catch {
      problems.push(t("{name} couldn't be opened. It may be damaged.", { name: file.name }));
    }
  }
  return { images, problems };
}
