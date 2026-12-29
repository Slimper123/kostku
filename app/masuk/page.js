"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Masuk() {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const d = new FormData(e.target);
    const { error } = await supabase.auth.signInWithPassword({ email: d.get("email"), password: d.get("password") });
    setBusy(false);
    if (error) return setMsg("Email atau password salah, atau email belum dikonfirmasi.");
    router.push("/");
  }

  return (
    <form onSubmit={submit} className="card mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-2xl font-bold">Masuk</h1>
      <label className="block"><span className="label">Email</span><input name="email" type="email" required autoComplete="email" className="field" /></label>
      <label className="block"><span className="label">Password</span><input name="password" type="password" required autoComplete="current-password" className="field" /></label>
      <button className="btn w-full" disabled={busy}>Masuk</button>
      {msg && <p role="alert" className="text-sm text-warn">{msg}</p>}
      <p className="text-sm text-muted">Belum punya akun? <Link href="/daftar" className="text-brand underline">Daftar</Link></p>
    </form>
  );
}
