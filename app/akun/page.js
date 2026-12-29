"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase, rupiah } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";

export default function Akun() {
  const profile = useProfile();
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState("");
  const load = () => supabase.from("bookings").select("*, kost(name)").eq("tenant_id", profile.id)
    .order("created_at", { ascending: false }).then(({ data }) => setRows(data ?? []));
  useEffect(() => { if (profile) load(); }, [profile?.id]);

  async function cancel(id) {
    const { error } = await supabase.rpc("set_booking_status", { p_booking: id, p_status: "dibatalkan" });
    setMsg(error ? "Gagal membatalkan. Muat ulang lalu coba lagi." : "");
    load();
  }

  if (profile === undefined) return <p>Memuat…</p>;
  if (!profile) return <p><Link href="/masuk" className="text-brand underline">Masuk</Link> untuk melihat booking.</p>;
  return (
    <>
      <h1 className="text-2xl font-bold">Booking saya</h1>
      {msg && <p role="alert" className="mt-2 text-sm text-warn">{msg}</p>}
      {!rows.length && <p className="card mt-4 p-6 text-muted">Belum ada booking. <Link href="/" className="text-brand underline">Cari kost</Link></p>}
      <ul className="mt-4 space-y-3">
        {rows.map((b) => (
          <li key={b.id} className="card flex flex-wrap items-center gap-3 p-4">
            <div className="mr-auto">
              <p className="font-semibold">{b.kost?.name ?? "Kost"}</p>
              <p className="text-sm text-muted">{b.start_date} · {b.months} bulan · {rupiah(b.price_per_month)} /bulan</p>
              <p className="text-sm font-medium text-warn">{b.status}</p>
            </div>
            <Link href={`/chat/${b.id}`} className="btn">Chat</Link>
            {b.status === "menunggu" && <button className="btn-outline" onClick={() => cancel(b.id)}>Batalkan</button>}
          </li>
        ))}
      </ul>
    </>
  );
}
