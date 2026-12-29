"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";

export default function DaftarChat() {
  const profile = useProfile();
  const [rows, setRows] = useState(null);

  useEffect(() => {
    if (!profile || profile.role === "admin") return;
    // RLS hanya mengembalikan booking yang melibatkan akun ini.
    supabase.from("bookings").select("id, status, tenant_id, created_at, kost(name), messages(body, created_at)")
      .order("id", { referencedTable: "messages", ascending: false })
      .limit(1, { referencedTable: "messages" })
      .then(({ data }) => {
        const last = (b) => b.messages[0]?.created_at ?? b.created_at;
        setRows((data ?? []).sort((a, b) => last(b).localeCompare(last(a))));
      });
  }, [profile?.id]);

  if (profile === undefined) return <p>Memuat…</p>;
  if (!profile) return <p><Link href="/masuk" className="text-brand underline">Masuk</Link> untuk melihat chat.</p>;
  if (profile.role === "admin") return <p>Admin tidak punya akses ke chat.</p>;
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Chat</h1>
      {rows === null && <p className="mt-3 text-muted">Memuat…</p>}
      {rows?.length === 0 && <p className="card mt-4 p-6 text-muted">Belum ada percakapan. Chat terbuka setelah ada booking.</p>}
      <ul className="mt-4 space-y-3">
        {rows?.map((b) => (
          <li key={b.id}>
            <Link href={`/chat/${b.id}`} className="card block p-4 hover:border-brand">
              <p className="font-semibold">{b.kost?.name ?? "Kost"}</p>
              <p className="text-sm text-muted">{b.tenant_id === profile.id ? "Pemilik" : "Penyewa"} · booking {b.status}</p>
              <p className="mt-1 truncate text-sm">{b.messages[0]?.body ?? "Belum ada pesan."}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
