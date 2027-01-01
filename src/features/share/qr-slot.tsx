import { getUser } from "@/features/auth/session";
import { supabaseConfig } from "@/lib/supabase/config";
import { QrShare } from "./qr-share";

/** Hidden when this site has no account service, because a QR code needs somewhere to keep the strip. */
export async function QrSlot() {
  const user = await getUser();
  return supabaseConfig && <QrShare signedIn={Boolean(user)} />;
}
