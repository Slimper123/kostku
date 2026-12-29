"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";

// status: undefined = memuat, null = belum pernah mengajukan.
export function useVerification(userId) {
  const [status, setStatus] = useState(undefined);
  const reload = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase.from("verifications").select("status").eq("user_id", userId).maybeSingle();
    setStatus(data?.status ?? null);
  }, [userId]);
  useEffect(() => { reload(); }, [reload]);
  return [status, reload];
}
