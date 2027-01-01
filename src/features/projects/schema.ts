import { z } from "zod";
import { decors } from "@/features/photobooth/decor";
import { MAX_ZOOM, type Crop } from "@/features/photobooth/crop";
import { CAPTION_MAX } from "@/features/photobooth/design-query";
import { ITEM_SIZE, MAX_ITEMS, TEXT_MAX, type Item } from "@/features/photobooth/items";
import { layouts } from "@/features/photobooth/layouts";
import { letterings } from "@/features/photobooth/lettering";
import { looks } from "@/features/photobooth/looks";
import { papers } from "@/features/photobooth/papers";
import { stickers } from "@/features/photobooth/stickers";
import { styles, type Design } from "@/features/photobooth/styles";
import type { Message } from "@/i18n/translate";

export const MAX_PROJECTS = 20;
export const MAX_PHOTOS = 24;
/** Hosts such as Vercel refuse request bodies over 4.5 MB. The storage bucket has the same limit. */
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const NAME_MAX = 60;

const ids = <T extends string>(list: readonly { id: T }[]) => z.enum(list.map((o) => o.id) as [T, ...T[]]);
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const percent = z.number().min(-100).max(100);

export const projectIdSchema = z.uuid();
export const fileIdSchema = z.string().regex(/^[a-z0-9-]{8,64}$/);
export const nameSchema = z
  .string()
  .trim()
  .min(1, "Give the project a name." satisfies Message)
  .max(NAME_MAX, "Use 60 characters or fewer." satisfies Message);

const placed = {
  id: z.string().min(1).max(64),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  rotation: z.number().min(-360).max(360),
};
const size = ({ min, max }: { min: number; max: number }) => z.number().min(min).max(max);

const itemSchema: z.ZodType<Item> = z.discriminatedUnion("kind", [
  z.object({
    ...placed,
    kind: z.literal("sticker"),
    sticker: ids(stickers),
    size: size(ITEM_SIZE.sticker),
    flip: z.boolean(),
  }),
  z.object({
    ...placed,
    kind: z.literal("text"),
    text: z.string().max(TEXT_MAX),
    lettering: ids(letterings),
    color: hex,
    outline: z.boolean(),
    size: size(ITEM_SIZE.text),
  }),
]);

export const designSchema: z.ZodType<Design> = z.object({
  styleId: ids(styles),
  frameId: z.string().max(40),
  layoutId: ids(layouts),
  paper: z.union([ids(papers), hex]),
  decor: ids(decors),
  lettering: ids(letterings),
  look: ids(looks),
  radius: z.number().min(0).max(200),
  spacing: z.number().min(0).max(100),
  caption: z.string().max(CAPTION_MAX),
  date: z.enum(["off", "footer", "stamp"]),
  adjust: z.object({ brightness: percent, contrast: percent, saturation: percent, temperature: percent }),
  border: z.object({ width: z.number().min(0).max(60), color: hex }),
  items: z.array(itemSchema).max(MAX_ITEMS),
});

const unit = z.number().min(-1).max(1);
const cropSchema: z.ZodType<Crop> = z.object({
  zoom: z.number().min(1).max(MAX_ZOOM),
  x: unit,
  y: unit,
  rotation: z.literal([0, 90, 180, 270]),
  flip: z.boolean(),
});

export const photosSchema = z
  .array(
    z.object({
      id: fileIdSchema,
      w: z.number().int().min(1).max(10_000),
      h: z.number().int().min(1).max(10_000),
      crop: cropSchema,
      takenAt: z.number().int().min(0).max(8.64e15),
    }),
  )
  .min(1, "Add a photo first." satisfies Message)
  .max(MAX_PHOTOS, "That's too many photos for one project. Remove some spares first." satisfies Message);

export const saveSchema = z.object({
  /** Null creates a project. */
  id: projectIdSchema.nullable(),
  name: nameSchema,
  design: designSchema,
  photos: photosSchema,
  /** File id of a small finished strip for the project list. */
  preview: fileIdSchema,
});

export type SaveInput = z.infer<typeof saveSchema>;
export type OpenedProject = Pick<SaveInput, "name" | "design" | "photos"> & { id: string };
export type ProjectSummary = { id: string; name: string; preview: string | null; updatedAt: string };

export const fileUrl = (projectId: string, fileId: string) => `/api/projects/${projectId}/files/${fileId}`;
