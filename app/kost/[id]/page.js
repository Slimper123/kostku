"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase, rupiah, today } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import { useVerification } from "@/lib/useVerification";
import Photo from "@/components/Photo";

export default function Detail() {
  const { id } = useParams();
  const profile = useProfile();
  const [verif] = useVerification(profile?.id);
  const [k, setK] = useState(undefined);
  const [start, setStart] = useState("");
  const [months, setMonths] = useState(6);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from("kost").select("*").eq("id", id).maybeSingle().then(({ data }) => setK(data));
  }, [id]);

  async function book(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("bookings").insert({ kost_id: id, start_date: start, months: Number(months) });
    setBusy(false);
    if (!error) return setMsg("Booking terkirim. Pantau statusnya di Booking saya.");
    setMsg(error.code === "23505" ? "Kamu masih punya booking yang menunggu untuk kost ini." : "Booking gagal. Cek tanggal dan ketersediaan kamar.");
  }

  if (k === undefined) return <p>Memuat…</p>;
  if (!k) return <p>Kost tidak ditemukan. <Link className="text-brand underline" href="/">Kembali ke pencarian</Link></p>;

  return (
    <>
      <Link href="/" className="text-sm font-semibold text-brand">← Kembali ke hasil</Link>
      <div className="mt-4 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div>
          <Photo className="h-72" />
          <h1 className="mt-5 text-3xl font-bold">{k.name}</h1>
          <p className="text-muted">{k.walk_minutes} menit jalan ke {k.campus} · {k.kost_type}</p>
          <p className="text-muted">{k.address}, {k.area}</p>
          <ul className="mt-3 flex flex-wrap gap-2">{k.facilities.map((x) => <li key={x} className="rounded-full border border-line bg-white px-4 py-2 text-sm">{x}</li>)}</ul>
          {k.description && <p className="mt-4 whitespace-pre-line">{k.description}</p>}
        </div>
        <aside className="space-y-3">
          <form onSubmit={book} className="card space-y-3 p-5">
            <p className="text-2xl font-bold text-brand">{rupiah(k.price_per_month)} /bulan</p>
            <p className="text-sm font-medium text-warn">{k.rooms_available ? `Sisa ${k.rooms_available} kamar` : "Penuh"}</p>
            <label className="block"><span className="label">Mulai masuk</span>
              <input required type="date" min={today()} className="field" value={start} onChange={(e) => setStart(e.target.value)} /></label>
            <label className="block"><span className="label">Lama sewa</span>
              <select className="field" value={months} onChange={(e) => setMonths(e.target.value)}>
                {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} bulan</option>)}
              </select></label>
            {profile === null && <Link href="/masuk" className="btn w-full">Masuk untuk booking</Link>}
            {profile?.role === "pencari" && verif !== undefined && verif !== "terverifikasi" && <Link href="/verifikasi" className="btn w-full">Verifikasi data diri dulu</Link>}
            {profile?.role === "pencari" && verif === "terverifikasi" && <button className="btn w-full" disabled={busy || !k.rooms_available}>Ajukan booking</button>}
            {profile && profile.role !== "pencari" && <p className="text-sm text-muted">Booking hanya untuk akun pencari.</p>}
            {msg && <p role="status" className="text-sm">{msg}</p>}
            <p className="text-xs text-muted">Belum ada biaya sebelum pemilik setuju.</p>
          </form>
          {k.status === "terverifikasi" && <div className="rounded-2xl bg-soft p-4 text-sm text-deep"><b>Kost terverifikasi</b><p>Sudah dicek oleh admin KostKu.</p></div>}
        </aside>
      </div>
    </>
  );
}
