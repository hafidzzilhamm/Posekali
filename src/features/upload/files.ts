import { prepareImage, type PreparedImage } from "@/features/studio/prepare-image";

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FILE_MB = 25;
export const MAX_FILES = 24;

/** Returns why a file can't be used, or null if it can. */
export function rejectReason(file: { name: string; type: string; size: number }): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return `${file.name} isn't a JPG, PNG, or WebP image.`;
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `${file.name} is larger than ${MAX_FILE_MB} MB.`;
  if (file.size === 0) return `${file.name} is empty.`;
  return null;
}

/** Validates and decodes files one at a time, to keep memory use low on phones. */
export async function readFiles(files: File[], room: number) {
  const images: PreparedImage[] = [];
  const problems: string[] = [];
  for (const file of files) {
    if (images.length >= room) {
      problems.push(`You can add up to ${MAX_FILES} photos. The rest were skipped.`);
      break;
    }
    const reason = rejectReason(file);
    if (reason) {
      problems.push(reason);
      continue;
    }
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      images.push(await prepareImage(bitmap, bitmap.width, bitmap.height));
      bitmap.close();
    } catch {
      problems.push(`${file.name} couldn't be opened. It may be damaged.`);
    }
  }
  return { images, problems };
}
