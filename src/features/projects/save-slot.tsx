import { getUser } from "@/features/auth/session";
import { supabaseConfig } from "@/lib/supabase/config";
import { SaveDialog } from "./save-dialog";

/** Hidden when this site has no account service, because there is nowhere to save to. */
export async function SaveSlot() {
  const user = await getUser();
  return supabaseConfig && <SaveDialog signedIn={Boolean(user)} />;
}
