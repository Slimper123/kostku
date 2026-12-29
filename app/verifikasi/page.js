"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import { useVerification } from "@/lib/useVerification";

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export default function Verifikasi() {
  const profile = useProfile();
  const [status, reload] = useVerification(profile?.id);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const d = new FormData(e.target);
    const file = d.get("file");
    if (!EXT[file.type] || file.size > 2 * 1024 * 1024) return setMsg("Pakai foto JPG, PNG, atau WebP maksimal 2 MB.");
    setBusy(true);
    const path = `${profile.id}/${crypto.randomUUID()}.${EXT[file.type]}`;
    let { error } = await supabase.storage.from("identitas").upload(path, file);
    if (!error) ({ error } = await supabase.rpc("submit_verification", { p_doc_type: d.get("doc_type"), p_path: path }));
    setBusy(false);
    setMsg(error ? "Gagal mengirim. Coba lagi nanti." : "");
    reload();
  }

  if (profile === undefined) return <p>Memuat…</p>;
  if (!profile) return <p><Link href="/masuk" className="text-brand underline">Masuk</Link> dulu untuk verifikasi.</p>;
  if (profile.role === "admin") return <p>Akun admin tidak perlu verifikasi.</p>;
  if (status === undefined) return <p>Memuat…</p>;

  return (
    <div className="card mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-2xl font-bold">Verifikasi data diri</h1>
      {status === "terverifikasi" && <p className="rounded-xl bg-soft p-3 text-deep">Akun kamu sudah terverifikasi.</p>}
      {status === "menunggu" && <p className="rounded-xl bg-soft p-3 text-deep">Dokumen sedang diperiksa admin.</p>}
      {status === "ditolak" && <p className="text-warn">Pengajuan ditolak. Kirim foto yang lebih jelas.</p>}
      {(status === null || status === "ditolak") && (
        <form onSubmit={submit} className="space-y-4">
          <p className="rounded-xl border border-line p-3 text-sm text-warn">Ini proyek demo. Unggah <b>dokumen contoh</b> saja, jangan KTP atau KTM asli.</p>
          <label className="block"><span className="label">Jenis dokumen</span>
            <select name="doc_type" className="field"><option value="ktm">KTM</option><option value="ktp">KTP</option></select></label>
          <label className="block"><span className="label">Foto (maks. 2 MB)</span>
            <input name="file" type="file" required accept="image/jpeg,image/png,image/webp" className="field py-2" /></label>
          <button className="btn w-full" disabled={busy}>{busy ? "Mengirim…" : "Kirim"}</button>
        </form>
      )}
      {msg && <p role="alert" className="text-sm text-warn">{msg}</p>}
    </div>
  );
}
