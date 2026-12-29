"use client";
import Link from "next/link";
import { useVerification } from "@/lib/useVerification";
import { useEffect, useState } from "react";
import { supabase, rupiah, FACILITIES } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";

export default function Pemilik() {
  const profile = useProfile();
  const [verif] = useVerification(profile?.id);
  const [kost, setKost] = useState([]);
  const [requests, setRequests] = useState([]);
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState(null);

  async function load() {
    const { data } = await supabase.from("kost").select("*").eq("owner_id", profile.id).order("created_at");
    setKost(data ?? []);
    const ids = (data ?? []).map((k) => k.id);
    const r = await supabase.from("bookings").select("*, kost(name)").in("kost_id", ids).in("status", ["menunggu", "disetujui"]).order("created_at", { ascending: false });
    setRequests(r.data ?? []);
  }
  useEffect(() => { if (profile?.role === "pemilik") load(); }, [profile?.id]);

  async function save(e) {
    e.preventDefault();
    const form = e.target;
    const d = new FormData(form);
    const row = Object.fromEntries(["name", "area", "address", "campus", "kost_type", "description"].map((k) => [k, d.get(k).trim()]));
    ["walk_minutes", "price_per_month", "rooms_available"].forEach((k) => (row[k] = Number(d.get(k))));
    row.facilities = d.getAll("facilities");
    // select() memastikan baris benar-benar tersimpan (RLS bisa menghasilkan 0 baris tanpa error).
    const query = editing
      ? supabase.from("kost").update(row).eq("id", editing.id)
      : supabase.from("kost").insert(row);
    const { data, error } = await query.select("status");
    if (error || !data.length) return setMsg("Gagal menyimpan. Periksa lagi isiannya.");
    setMsg(data[0].status === "terverifikasi" ? "Perubahan tersimpan." : "Tersimpan. Kost tampil setelah diverifikasi admin.");
    form.reset();
    setEditing(null);
    load();
  }

  async function decide(id, status) {
    const { error } = await supabase.rpc("set_booking_status", { p_booking: id, p_status: status });
    setMsg(error ? "Gagal mengubah status. Cek sisa kamar." : "");
    load();
  }

  if (profile === undefined) return <p>Memuat…</p>;
  if (profile?.role !== "pemilik") return <p>Halaman ini untuk akun pemilik kost.</p>;

  const input = (name, label, props) => (
    <label className="block"><span className="label">{label}</span><input name={name} required className="field" {...props} defaultValue={editing?.[name] ?? props?.defaultValue} /></label>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section>
        <h1 className="text-2xl font-bold">Booking masuk</h1>
        {!requests.length && <p className="mt-2 text-muted">Belum ada booking.</p>}
        {requests.map((b) => (
          <div key={b.id} className="card mt-3 p-4">
            <p className="font-semibold">{b.kost?.name}</p>
            <p className="text-sm text-muted">Masuk {b.start_date} · {b.months} bulan · {b.status}</p>
            <div className="mt-2 flex gap-2">
              <Link href={`/chat/${b.id}`} className="btn-outline">Chat</Link>
              {b.status === "menunggu" && <>
                <button className="btn" onClick={() => decide(b.id, "disetujui")}>Setujui</button>
                <button className="btn-outline" onClick={() => decide(b.id, "ditolak")}>Tolak</button>
              </>}
            </div>
          </div>
        ))}
        <h2 className="mt-8 text-xl font-bold">Kost saya</h2>
        {kost.map((k) => (
          <div key={k.id} className="card mt-3 p-4">
            <p className="font-semibold">{k.name}</p>
            <p className="text-sm text-muted">{rupiah(k.price_per_month)} · sisa {k.rooms_available} kamar</p>
            <p className="text-sm font-medium text-warn">{k.status}</p>
            <button className="btn-outline mt-2" onClick={() => { setEditing(k); setMsg(""); document.getElementById("form-kost").scrollIntoView({ behavior: "smooth" }); }}>Edit</button>
          </div>
        ))}
      </section>
      <form id="form-kost" key={editing?.id ?? "baru"} onSubmit={save} className="card space-y-3 p-5">
        <h2 className="text-xl font-bold">{editing ? `Edit ${editing.name}` : "Pasang kost"}</h2>
        {editing && <p className="text-sm text-muted">Mengubah nama, daerah, alamat, harga, kampus, jarak, atau tipe membuat kost perlu diverifikasi ulang.</p>}
        {input("name", "Nama kost", { minLength: 3, maxLength: 100 })}
        {input("area", "Daerah", { maxLength: 80, placeholder: "Kemanggisan" })}
        {input("address", "Alamat", { maxLength: 250 })}
        {input("campus", "Kampus terdekat", { maxLength: 80, defaultValue: "BINUS Kemanggisan" })}
        {input("walk_minutes", "Menit jalan kaki", { type: "number", min: 1, max: 120 })}
        {input("price_per_month", "Harga per bulan (Rp)", { type: "number", min: 100000, max: 50000000 })}
        {input("rooms_available", "Kamar tersedia", { type: "number", min: 0, max: 500 })}
        <label className="block"><span className="label">Tipe</span>
          <select name="kost_type" className="field" defaultValue={editing?.kost_type ?? "campur"}><option value="campur">Campur</option><option value="putra">Putra</option><option value="putri">Putri</option></select></label>
        <fieldset className="flex flex-wrap gap-4 text-sm"><legend className="label">Fasilitas</legend>
          {FACILITIES.map((x) => <label key={x} className="flex min-h-11 items-center gap-2"><input type="checkbox" name="facilities" value={x} defaultChecked={editing?.facilities.includes(x)} />{x}</label>)}
        </fieldset>
        <label className="block"><span className="label">Deskripsi dan aturan</span><textarea name="description" defaultValue={editing?.description} maxLength={2000} rows={4} className="field py-2" /></label>
        {!editing && verif !== "terverifikasi" && <p className="text-sm text-warn">Untuk pasang kost baru, <Link href="/verifikasi" className="underline">verifikasi data diri</Link> dulu.</p>}
        <button disabled={!editing && verif !== "terverifikasi"} className="btn w-full">{editing ? "Simpan perubahan" : "Simpan"}</button>
        {editing && <button type="button" className="btn-outline w-full" onClick={() => setEditing(null)}>Batal</button>}
        {msg && <p role="status" className="text-sm">{msg}</p>}
      </form>
    </div>
  );
}
