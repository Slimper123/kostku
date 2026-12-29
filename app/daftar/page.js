"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Daftar() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const d = new FormData(e.target);
    const { data, error } = await supabase.auth.signUp({
      email: d.get("email"),
      password: d.get("password"),
      options: { data: { full_name: d.get("name"), role: d.get("role") } },
    });
    setBusy(false);
    if (error) return setMsg(error.code === "user_already_exists"
      ? "Email ini sudah terdaftar. Silakan masuk."
      : "Pendaftaran gagal. Coba password yang lebih kuat atau tunggu sebentar.");
    setMsg(data.session ? "Akun dibuat, kamu sudah masuk." : "Cek email kamu untuk konfirmasi akun, lalu masuk.");
  }

  return (
    <form onSubmit={submit} className="card mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-2xl font-bold">Daftar</h1>
      <label className="block"><span className="label">Nama</span><input name="name" required maxLength={100} autoComplete="name" className="field" /></label>
      <label className="block"><span className="label">Email</span><input name="email" type="email" required autoComplete="email" className="field" /></label>
      <label className="block"><span className="label">Password (minimal 10 karakter)</span><input name="password" type="password" required minLength={10} autoComplete="new-password" className="field" /></label>
      <label className="block"><span className="label">Saya mau</span>
        <select name="role" className="field"><option value="pencari">Cari kost</option><option value="pemilik">Pasang kost</option></select></label>
      <button className="btn w-full" disabled={busy}>Daftar</button>
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </form>
  );
}
