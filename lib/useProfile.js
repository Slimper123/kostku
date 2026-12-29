"use client";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

// undefined = masih memuat, null = belum masuk.
// Hanya untuk tampilan: hak akses sebenarnya dicek oleh RLS di database.
export function useProfile() {
  const [profile, setProfile] = useState(undefined);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return alive && setProfile(null);
      const { data } = await supabase.from("profiles").select("id, full_name, role").eq("id", user.id).single();
      if (alive) setProfile(data ?? null);
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => setTimeout(load, 0));
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);
  return profile;
}
