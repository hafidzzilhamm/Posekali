import type { NextRequest } from "next/server";
import { getUser } from "@/features/auth/session";
import { fileIdSchema, MAX_FILE_BYTES, projectIdSchema } from "@/features/projects/schema";
import { BUCKET, filePath } from "@/features/projects/storage";
import { createSupabase } from "@/lib/supabase/server";

type Context = RouteContext<"/api/projects/[id]/files/[file]">;

const answer = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

/** The storage path comes from the session's user, never from the address. Storage policies check it again. */
async function locate(ctx: Context) {
  const { id, file } = await ctx.params;
  if (!projectIdSchema.safeParse(id).success || !fileIdSchema.safeParse(file).success) return { problem: 404 } as const;
  const [user, supabase] = await Promise.all([getUser(), createSupabase()]);
  if (!user || !supabase) return { problem: 401 } as const;
  return { bucket: supabase.storage.from(BUCKET), path: filePath(user.id, id, file) };
}

export async function GET(_: NextRequest, ctx: Context) {
  const target = await locate(ctx);
  if ("problem" in target) return answer(target.problem!);
  const { data, error } = await target.bucket.download(target.path);
  if (error) return answer(404);
  return new Response(data, {
    headers: {
      "Content-Type": "image/jpeg",
      // A file never changes, but keep it short: this may be a shared computer.
      "Cache-Control": "private, max-age=600",
    },
  });
}

export async function PUT(request: NextRequest, ctx: Context) {
  const target = await locate(ctx);
  if ("problem" in target) return answer(target.problem!);
  // A missing length reads as 0 and is refused too.
  const length = Number(request.headers.get("content-length"));
  if (!length) return answer(411);
  if (length > MAX_FILE_BYTES) return answer(413);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_FILE_BYTES) return answer(413);
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return answer(415);

  const { error } = await target.bucket.upload(target.path, bytes, { contentType: "image/jpeg" });
  // Already there from an earlier attempt: files never change, so that is a success.
  if (error && !/exist/i.test(error.message)) {
    console.error("Could not store a project file", error.message);
    return answer(502);
  }
  return answer(204);
}
