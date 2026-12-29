import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_KEY
);

export const rupiah = (n) => "Rp" + Number(n).toLocaleString("id-ID");
export const FACILITIES = ["AC", "KM dalam", "WiFi", "Parkir motor", "Bebas jam malam"];
export const today = () => new Date().toLocaleDateString("en-CA");
