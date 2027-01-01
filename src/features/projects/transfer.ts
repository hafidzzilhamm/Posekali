import { exportStrip } from "@/features/photobooth/render";
import { getLayout } from "@/features/photobooth/layouts";
import { loadDesignFonts } from "@/features/photobooth/styles";
import { decodePhoto, useStudio, type Photo } from "@/features/studio/store";
import { uid } from "@/lib/utils";
import { Problem } from "@/i18n/translate";
import { finishSave, getProject, startSave } from "./actions";
import { fileUrl, MAX_FILE_BYTES } from "./limits";
import type { SaveInput } from "./schema";

/** Runs a few at a time: phones on mobile data stall when every photo is sent at once. */
async function eachOf<T>(list: readonly T[], work: (item: T) => Promise<void>) {
  const queue = [...list];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await work(item);
    }),
  );
}

/** Very detailed photos can pass the upload limit, so those are compressed a little more. */
async function fitForUpload(photo: Photo): Promise<Blob> {
  let blob = photo.blob;
  const canvas = document.createElement("canvas");
  for (const quality of [0.85, 0.7, 0.5]) {
    if (blob.size <= MAX_FILE_BYTES) break;
    canvas.width = photo.w;
    canvas.height = photo.h;
    canvas.getContext("2d")?.drawImage(photo.image, 0, 0);
    blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Problem("A photo couldn't be prepared."))), "image/jpeg", quality),
    );
  }
  canvas.width = canvas.height = 0;
  return blob;
}

async function upload(projectId: string, fileId: string, blob: Blob) {
  const response = await fetch(fileUrl(projectId, fileId), {
    method: "PUT",
    headers: { "Content-Type": "image/jpeg" },
    body: blob,
  });
  if (response.status === 401) throw new Problem("You're logged out. Log in, then save again.");
  if (!response.ok) throw new Problem("A photo didn't upload. Check your connection, then save again.");
}

/** Saves the current strip to the account. Only photos that aren't stored yet are sent. */
export async function saveStrip(name: string, asCopy: boolean, onProgress: (done: number, total: number) => void) {
  const { design, photos, project } = useStudio.getState();
  const layout = getLayout(design.layoutId);
  const preview = uid();
  const families = await loadDesignFonts(design);
  const takenAt = new Date(photos[0]?.takenAt ?? Date.now());
  const previewBlob = await exportStrip({ design, photos, families, takenAt }, "jpeg", 480 / layout.width);

  const input: SaveInput = {
    id: asCopy ? null : (project?.id ?? null),
    name,
    design,
    photos: photos.map(({ id, w, h, crop, takenAt: at }) => ({ id, w, h, crop, takenAt: Math.round(at) })),
    preview,
  };
  const started = await startSave(input);
  if (!started.ok) throw new Problem(started.error);
  // Linked before the upload, so that trying again continues this project instead of making another.
  useStudio.getState().setProject({ id: started.id, name: input.name, dirty: true });

  let done = 0;
  onProgress(0, started.missing.length);
  await eachOf(started.missing, async (fileId) => {
    const photo = photos.find((p) => p.id === fileId);
    await upload(started.id, fileId, photo ? await fitForUpload(photo) : previewBlob);
    onProgress(++done, started.missing.length);
  });
  const finished = await finishSave({ ...input, id: started.id });
  if (!finished.ok) throw new Problem(finished.error);

  const now = useStudio.getState();
  // Another strip may have been opened, or this one edited, while the photos were uploading.
  if (now.project?.id === started.id) {
    now.setProject({ id: started.id, name: input.name, dirty: now.design !== design || now.photos !== photos });
  }
}

/** Replaces the strip on this device with a saved project. Nothing changes if a photo can't be loaded. */
export async function openSavedProject(id: string) {
  const result = await getProject(id);
  if (!result.ok) throw new Problem(result.error);
  const { name, design, photos } = result.project;
  const loaded = new Array<Photo>(photos.length);
  await eachOf([...photos.entries()], async ([i, photo]) => {
    const response = await fetch(fileUrl(id, photo.id));
    if (!response.ok) throw new Problem("A photo in this project couldn't be loaded. Try again.");
    loaded[i] = await decodePhoto(photo, await response.blob());
  });
  useStudio.getState().openProject({ id, name, dirty: false }, design, loaded);
}
