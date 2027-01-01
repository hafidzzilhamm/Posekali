import { getUser } from "@/features/auth/session";
import { QrShare } from "@/features/share/qr-share";
import { supabaseConfig } from "@/lib/supabase/config";
import { DownloadDialog } from "./download-dialog";

/** Downloading and sharing need an account, unless this site has no account service to log in to. */
export async function DownloadSlot() {
  const user = await getUser();
  return <DownloadDialog locked={Boolean(supabaseConfig) && !user} qr={supabaseConfig && <QrShare />} />;
}
