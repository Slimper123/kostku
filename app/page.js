"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase, rupiah, FACILITIES } from "@/lib/supabase";
import AreaSearch from "@/components/AreaSearch";
import Photo from "@/components/Photo";

const START = { area: "", min: "", max: "", type: "", walk: 0, fac: [] };

export default function Home() {
  const [all, setAll] = useState(null);
  const [error, setError] = useState("");
  const [f, setF] = useState(START);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    supabase.from("kost").select("*").eq("status", "terverifikasi").order("walk_minutes").limit(200)
      .then(({ data, error }) => (error ? setError("Gagal memuat data. Coba muat ulang halaman.") : setAll(data)));
  }, []);

  const options = useMemo(() => {
    const uniq = (key, kind) => [...new Set((all ?? []).map((k) => k[key]))].map((name) => ({ name, kind }));
    return [...uniq("area", "Daerah"), ...uniq("campus", "Kampus")];
  }, [all]);

  const q = f.area.toLowerCase();
  const list = (all ?? []).filter((k) =>
    (!q || [k.area, k.campus, k.address].some((s) => s.toLowerCase().includes(q))) &&
    (!f.min || k.price_per_month >= Number(f.min)) &&
    (!f.max || k.price_per_month <= Number(f.max)) &&
    (!f.type || k.kost_type === f.type) &&
    (!f.walk || k.walk_minutes <= f.walk) &&
    f.fac.every((x) => k.facilities.includes(x)));

  return (
    <>
      <h1 className="text-3xl font-bold sm:text-4xl">Cari kost dekat kampus</h1>
      <p className="mt-2 text-muted">Pilih seberapa jauh, lalu sesuaikan budget.</p>

      <section className="card mt-6 p-4" aria-label="Filter pencarian">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AreaSearch value={f.area} onChange={(v) => set("area", v)} options={options} />
          <label><span className="label">Budget minimum (Rp)</span>
            <input className="field" type="number" min="0" step="100000" value={f.min} onChange={(e) => set("min", e.target.value)} /></label>
          <label><span className="label">Budget maksimum (Rp)</span>
            <input className="field" type="number" min="0" step="100000" value={f.max} onChange={(e) => set("max", e.target.value)} /></label>
          <label><span className="label">Tipe kost</span>
            <select className="field" value={f.type} onChange={(e) => set("type", e.target.value)}>
              <option value="">Semua tipe</option><option value="putra">Putra</option><option value="putri">Putri</option><option value="campur">Campur</option>
            </select></label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <span className="mr-2 text-sm font-semibold">Jalan kaki dari kampus</span>
          {[[5, "≤ 5 menit"], [10, "≤ 10 menit"], [15, "≤ 15 menit"], [0, "Semua jarak"]].map(([v, t]) => (
            <button key={v} aria-pressed={f.walk === v} onClick={() => set("walk", v)}
              className={f.walk === v ? "btn" : "btn-outline"}>{t}</button>
          ))}
        </div>
      </section>

      <div className="mt-3 flex flex-wrap gap-2">
        {FACILITIES.map((x) => {
          const on = f.fac.includes(x);
          return <button key={x} aria-pressed={on} className={`chip ${on ? "chip-on" : ""}`}
            onClick={() => set("fac", on ? f.fac.filter((y) => y !== x) : [...f.fac, x])}>{x}{on ? " ×" : ""}</button>;
        })}
        <button className="min-h-11 px-3 text-sm font-semibold text-brand" onClick={() => setF(START)}>Reset</button>
      </div>

      <p className="mt-6 text-sm font-medium text-muted" role="status">{error || (all === null ? "Memuat…" : `${list.length} kost ditemukan`)}</p>
      {all && !list.length && <p className="card mt-3 p-6 text-muted">Belum ada kost yang cocok. Coba naikkan budget atau pilih "Semua jarak".</p>}
      <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((k) => (
          <li key={k.id}>
            <Link href={`/kost/${k.id}`} className="card block h-full p-2 hover:border-brand">
              <Photo className="h-40" />
              <div className="p-2">
                <h2 className="font-semibold">{k.name}</h2>
                <p className="text-sm text-muted">{k.walk_minutes} menit jalan ke kampus</p>
                <p className="text-sm text-muted">{k.facilities.join(" · ")}</p>
                <p className="mt-2 text-lg font-bold text-brand">{rupiah(k.price_per_month)} /bulan</p>
                <p className="text-sm font-medium text-warn">{k.rooms_available ? `Sisa ${k.rooms_available} kamar` : "Penuh"}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
