"use client";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";

export default function Nav() {
  const profile = useProfile();
  return (
    <header className="border-b border-line bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3 text-sm font-medium text-muted">
        <Link href="/" className="mr-auto text-xl font-bold text-brand">KostKu</Link>
        {profile?.role === "pemilik" && <Link href="/pemilik">Kost saya</Link>}
        {profile?.role === "admin" && <Link href="/admin">Admin</Link>}
        {profile && profile.role !== "admin" && <Link href="/verifikasi">Verifikasi</Link>}
        {profile && <Link href="/akun">Booking saya</Link>}
        {profile && profile.role !== "admin" && <Link href="/chat">Chat</Link>}
        {profile ? (
          <button className="btn-outline" onClick={() => supabase.auth.signOut()}>Keluar</button>
        ) : (
          <><Link href="/daftar">Daftar</Link><Link href="/masuk" className="btn">Masuk</Link></>
        )}
      </nav>
    </header>
  );
}
