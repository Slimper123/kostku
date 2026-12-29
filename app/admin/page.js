"use client";
import { useEffect, useState } from "react";
import { supabase, rupiah } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";

export default function Admin() {
  const profile = useProfile();
  const [rows, setRows] = useState([]);
  const [docs, setDocs] = useState([]);
  const loadDocs = async () => {
    const { data } = await supabase.from("verifications").select("*, profiles(full_name, role)").eq("status", "menunggu").order("submitted_at");
    setDocs(data ?? []);
  };
  async function view(path) {
    // Tautan sementara, kedaluwarsa dalam 60 detik.
    const tab = window.open("", "_blank");
    const { data } = await supabase.storage.from("identitas").createSignedUrl(path, 60);
    if (!data) return tab?.close();
    tab.opener = null;
    tab.location = data.signedUrl;
  }
  async function review(user, status) {
    await supabase.rpc("set_verification_status", { p_user: user, p_status: status });
    loadDocs();
  }
  const load = () => supabase.from("kost").select("*").eq("status", "menunggu").order("created_at").then(({ data }) => setRows(data ?? []));
  useEffect(() => { if (profile?.role === "admin") { load(); loadDocs(); } }, [profile?.id]);

  async function decide(id, status) {
    await supabase.rpc("set_kost_status", { p_kost: id, p_status: status });
    load();
  }

  if (profile === undefined) return <p>Memuat…</p>;
  if (profile?.role !== "admin") return <p>Halaman ini khusus admin.</p>;
  return (
    <>
      <h1 className="text-2xl font-bold">Verifikasi data diri</h1>
      {!docs.length && <p className="mt-2 text-muted">Tidak ada yang menunggu.</p>}
      {docs.map((d) => (
        <div key={d.user_id} className="card mt-3 p-4">
          <p className="font-semibold">{d.profiles?.full_name || "Tanpa nama"}</p>
          <p className="text-sm text-muted">{d.profiles?.role} · {d.doc_type.toUpperCase()}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button className="btn-outline" onClick={() => view(d.path)}>Lihat dokumen</button>
            <button className="btn" onClick={() => review(d.user_id, "terverifikasi")}>Setujui</button>
            <button className="btn-outline" onClick={() => review(d.user_id, "ditolak")}>Tolak</button>
          </div>
        </div>
      ))}
      <h1 className="mt-8 text-2xl font-bold">Verifikasi kost</h1>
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
