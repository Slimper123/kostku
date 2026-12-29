"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";

export default function Chat() {
  const { id } = useParams();
  const profile = useProfile();
  const [booking, setBooking] = useState(undefined);
  const [rows, setRows] = useState([]);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("messages").select("*").eq("booking_id", id).order("id", { ascending: false }).limit(200);
    setRows((data ?? []).reverse());
  }, [id]);

  useEffect(() => {
    if (!profile) return;
    supabase.from("bookings").select("status, tenant_id, kost(name, owner_id)").eq("id", id).maybeSingle()
      .then(({ data }) => setBooking(data));
    // Realtime tetap tunduk pada RLS: hanya peserta booking yang menerima pesan.
    const channel = supabase.channel(`chat-${id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `booking_id=eq.${id}` }, load)
      .subscribe((s) => s === "SUBSCRIBED" && load());
    load();
    return () => { supabase.removeChannel(channel); };
  }, [id, profile?.id, load]);

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [rows.length]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    const { error } = await supabase.from("messages").insert({ booking_id: id, body: text.trim() });
    setBusy(false);
    if (error) return setMsg(error.message.includes("RATE_LIMIT") ? "Terlalu cepat. Tunggu sebentar." : "Pesan gagal dikirim.");
    setText("");
    setMsg("");
    load();
  }

  if (profile === undefined) return <p>Memuat…</p>;
  if (!profile) return <p><Link href="/masuk" className="text-brand underline">Masuk</Link> untuk membuka chat.</p>;
  if (booking === undefined) return <p>Memuat…</p>;
  const isTenant = booking?.tenant_id === profile.id;
  if (!booking || (!isTenant && booking.kost?.owner_id !== profile.id)) return <p>Chat tidak ditemukan.</p>;
  const open = ["menunggu", "disetujui"].includes(booking.status);

  return (
    <div className="mx-auto max-w-2xl">
      <Link href={isTenant ? "/akun" : "/pemilik"} className="text-sm font-semibold text-brand">← Kembali</Link>
      <div className="card mt-3 p-4">
        <h1 className="text-xl font-bold">{booking.kost?.name ?? "Kost"}</h1>
        <p className="text-sm text-muted">Chat dengan {isTenant ? "pemilik" : "penyewa"} · booking {booking.status}</p>
        <ul className="mt-4 flex h-96 flex-col gap-2 overflow-y-auto" aria-live="polite">
          {!rows.length && <li className="text-sm text-muted">Belum ada pesan.</li>}
          {rows.map((m) => {
            const mine = m.sender_id === profile.id;
            return (
              <li key={m.id} className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${mine ? "self-end bg-brand text-white" : "self-start bg-soft text-ink"}`}>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p className="mt-1 text-xs opacity-80">{new Date(m.created_at).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })}</p>
              </li>
            );
          })}
          <li ref={end} />
        </ul>
        {open ? (
          <form onSubmit={send} className="mt-3 flex gap-2">
            <input className="field" aria-label="Tulis pesan" placeholder="Tulis pesan" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn" disabled={busy}>Kirim</button>
          </form>
        ) : <p className="mt-3 text-sm text-muted">Chat ditutup karena booking {booking.status}.</p>}
        {msg && <p role="alert" className="mt-2 text-sm text-warn">{msg}</p>}
      </div>
    </div>
  );
}
