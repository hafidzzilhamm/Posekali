import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-dvh place-content-center justify-items-center gap-5 px-5 text-center">
        <h1 className="display text-5xl">Nothing developed here</h1>
        <p className="text-ink-soft">This page doesn&apos;t exist, or it moved.</p>
        <Button asChild>
          <Link href="/studio">Go to the studio</Link>
        </Button>
      </main>
    </>
  );
}
