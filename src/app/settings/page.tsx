import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { logOut, updateProfile } from "@/features/auth/actions";
import { AuthForm } from "@/features/auth/auth-form";
import { getUser } from "@/features/auth/session";
import { DeletePhotosSetting, ThemeSetting } from "@/features/studio/device-settings";

export const metadata: Metadata = { title: "Settings" };

function Row({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t py-7 first:border-t-0 sm:grid-cols-[1fr_1.2fr] sm:gap-10">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">{hint}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

async function Account() {
  const user = await getUser();
  if (!user) {
    return (
      <Row title="Account" hint="You're using the photobooth as a guest.">
        <Button asChild variant="glass">
          <Link href="/login?next=/settings">Log in</Link>
        </Button>
      </Row>
    );
  }
  return (
    <>
      <Row title="Profile" hint={`Signed in as ${user.email}.`}>
        <AuthForm action={updateProfile} fields={["name"]} submit="Save name" defaults={{ name: user.name }} />
      </Row>
      <Row title="Access" hint="Change your password or log out on this device.">
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="glass">
            <Link href="/reset-password">Change password</Link>
          </Button>
          <form action={logOut}>
            <Button type="submit" variant="glass">
              Log out
            </Button>
          </form>
        </div>
      </Row>
    </>
  );
}

export default function SettingsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 pt-28 pb-16">
        <h1 className="display mb-8 text-4xl sm:text-5xl">Settings</h1>
        <div className="glass rounded-panel px-6 sm:px-9">
          <Row title="Theme" hint="How the site looks. Your strips aren't affected.">
            <ThemeSetting />
          </Row>
          <Row title="Photos on this device" hint="Your strip in progress is kept in this browser. Projects you saved to your account aren't affected.">
            <DeletePhotosSetting />
          </Row>
          <Suspense fallback={<div className="h-32 border-t" />}>
            <Account />
          </Suspense>
        </div>
      </main>
    </>
  );
}
