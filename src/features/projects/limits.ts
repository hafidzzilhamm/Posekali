// Apart from schema.ts, so that the browser can use these without downloading the validation library.

export const MAX_PROJECTS = 20;
export const MAX_PHOTOS = 24;
/** Hosts such as Vercel refuse request bodies over 4.5 MB. The storage bucket has the same limit. */
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const NAME_MAX = 60;

export const fileUrl = (projectId: string, fileId: string) => `/api/projects/${projectId}/files/${fileId}`;
