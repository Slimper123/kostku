# Audit Keamanan KostKu

- Tanggal: 29 Desember 2026
- Acuan: OWASP Top 10:2025
- Cakupan: kode Next.js (browser), skema, RLS, fungsi, dan bucket Supabase
- Metode: tinjauan kode, Supabase Security Advisor, `npm audit` (0 kerentanan), uji aturan database dengan simulasi peran (selalu di-rollback)
- Sifat: tinjauan mandiri tahap awal, bukan penetration test

## Ringkasan

| ID | Temuan | Keparahan | Status |
| --- | --- | --- | --- |
| A06-001 | Ubah jarak, kampus, atau tipe kost tidak memicu verifikasi ulang (CWE-841) | Low | Diperbaiki |
| A06-002 | Pemilik bisa menghapus kost lewat API, ikut menghapus booking dan chat (CWE-841) | Low | Diperbaiki |
| A09-001 | Admin membuka dokumen identitas tanpa tercatat (CWE-778) | Low | Sebagian |
| A10-001 | Kegagalan batal dan verifikasi tidak ditampilkan (CWE-755) | Low | Diperbaiki |
| A07-001 | Konfirmasi email nonaktif, siapa pun bisa daftar dengan email orang lain | Medium | Terbuka |
| A07-002 | Akun admin dan pemilik belum memakai MFA (CWE-308) | Medium | Terbuka |
| A07-003 | Panjang password minimal hanya dicek di browser (CWE-521) | Low | Diperbaiki |
| A02-001 | CSP masih `unsafe-inline` untuk script, sesi disimpan di localStorage | Low | Terbuka |
| A06-003 | Tipe file upload hanya dicek dari tipe yang diklaim (CWE-434) | Low | Diterima (bucket privat, hanya tipe gambar) |
| A06-004 | Dokumen identitas disimpan tanpa batas waktu | Low | Terbuka |

Tingkat keyakinan High untuk A06, A09, A10, A07-002, dan A02-001. Medium untuk A07-001 dan A07-003 karena bergantung pada pengaturan dashboard.

## Perbaikan

- A06-001: trigger `private.reverify_kost` kini mencakup `campus`, `walk_minutes`, `kost_type`. Uji: status kembali `menunggu`.
- A06-002: hak `delete` pada `public.kost` dan policy-nya dicabut. Uji: ditolak.
- A09-001: `log_document_view` mencatat ke `audit_logs` sebelum tautan dibuat. Keterbatasan: admin yang memanggil Storage API langsung tidak tercatat.
- A07-003: panjang password minimal di Supabase Auth diset 10 (pengaturan dashboard, belum diuji lewat API).
- A10-001: pesan gagal ditampilkan di halaman Booking dan Admin.

## Yang sudah diuji dan ditolak

Daftar sebagai admin, menaikkan role sendiri, memverifikasi kost atau akun sendiri, menyetujui booking sendiri, booking tanpa verifikasi, membaca booking, dokumen, atau chat orang lain, memalsukan pengirim pesan, spam chat.

## Peringatan Supabase Advisor

- Fungsi `SECURITY DEFINER` yang bisa dipanggil user login: disengaja, tiap fungsi mengecek role atau kepemilikan.
- Leaked password protection nonaktif: terbuka.

## Belum dinilai

Header di produksi, batas percobaan login bawaan Supabase, backup, alerting, dan uji manual dengan Burp Suite.
