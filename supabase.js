
// THE MIDNIGHT ARCHIVES
// Supabase client

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://ixzqtxavubwjkckwageg.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Bgo1dX8dNsKNPHH9a8XYfA_W7n_icaR";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
