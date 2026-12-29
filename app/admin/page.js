"use client";
import { useEffect, useState } from "react";
import { supabase, rupiah } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";

export default function Admin() {
  const profile = useProfile();
  const [rows, setRows] = useState([]);
  const load = () => supabase.from("kost").select("*").eq("status", "menunggu").order("created_at").then(({ data }) => setRows(data ?? []));
  useEffect(() => { if (profile?.role === "admin") load(); }, [profile?.id]);

  async function decide(id, status) {
    await supabase.rpc("set_kost_status", { p_kost: id, p_status: status });
    load();
  }

  if (profile === undefined) return <p>Memuat…</p>;
  if (profile?.role !== "admin") return <p>Halaman ini khusus admin.</p>;
  return (
    <>
      <h1 className="text-2xl font-bold">Verifikasi kost</h1>
      {!rows.length && <p className="mt-2 text-muted">Tidak ada yang menunggu.</p>}
      {rows.map((k) => (
        <div key={k.id} className="card mt-3 p-4">
          <p className="font-semibold">{k.name}</p>
          <p className="text-sm text-muted">{k.address}, {k.area} · {rupiah(k.price_per_month)}</p>
          <div className="mt-2 flex gap-2">
            <button className="btn" onClick={() => decide(k.id, "terverifikasi")}>Verifikasi</button>
            <button className="btn-outline" onClick={() => decide(k.id, "ditolak")}>Tolak</button>
          </div>
        </div>
      ))}
    </>
  );
}
