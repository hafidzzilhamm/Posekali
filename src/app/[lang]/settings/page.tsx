import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { logOut, updateProfile } from "@/features/auth/actions";
import { AuthForm } from "@/features/auth/auth-form";
import { DeleteAccountButton } from "@/features/auth/delete-account";
import { getUser } from "@/features/auth/session";
import { SHARE_DAYS } from "@/features/share/limits";
import { DeleteLinksButton } from "@/features/share/qr-share";
import { DeletePhotosSetting, LanguageSetting, ThemeSetting } from "@/features/studio/device-settings";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Settings");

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
  const t = await getT();
  const user = await getUser();
  if (!user) {
    return (
      <Row title={t("Account")} hint={t("You're using the photobooth as a guest.")}>
        <Button asChild variant="glass">
          <Link href="/login?next=/settings">{t("Log in")}</Link>
        </Button>
      </Row>
    );
  }
  return (
    <>
      <Row title={t("Profile")} hint={t("Signed in as {email}.", { email: user.email })}>
        <AuthForm action={updateProfile} fields={["name"]} submit="Save name" defaults={{ name: user.name }} />
      </Row>
      <Row title={t("Shared links")} hint={t("Links behind your QR codes stop working after {days} days. Delete them sooner here.", { days: SHARE_DAYS })}>
        <DeleteLinksButton />
      </Row>
      <Row title={t("Access")} hint={t("Change your password or log out on this device.")}>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="glass">
            <Link href="/reset-password">{t("Change password")}</Link>
          </Button>
          <form action={logOut}>
            <Button type="submit" variant="glass">
              {t("Log out")}
            </Button>
          </form>
        </div>
      </Row>
      <Row title={t("Delete account")} hint={t("Deletes your account and everything saved in it.")}>
        <DeleteAccountButton />
      </Row>
    </>
  );
}

export default async function SettingsPage() {
  const t = await getT();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 pt-28 pb-16">
        <h1 className="display mb-8 text-4xl sm:text-5xl">{t("Settings")}</h1>
        <div className="glass rounded-panel px-6 sm:px-9">
          <Row title={t("Language")} hint={t("The language of the site. Text on your strips stays as you wrote it.")}>
            <LanguageSetting />
          </Row>
          <Row title={t("Theme")} hint={t("How the site looks. Your strips aren't affected.")}>
            <ThemeSetting />
          </Row>
          <Row title={t("Photos on this device")} hint={t("Your strip in progress is kept in this browser. Projects you saved to your account aren't affected.")}>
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
