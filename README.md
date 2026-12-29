# KostKu

Web untuk mencari, memesan, dan mengelola kost dekat kampus. Proyek portofolio dengan fokus pengamanan aplikasi.

Demo: https://kostku-delta.vercel.app (hanya data contoh, jangan unggah identitas asli)

## Fitur

- Cari dan filter: daerah, budget, tipe, jarak jalan kaki, fasilitas
- Tiga role: pencari, pemilik, admin
- Pasang dan edit kost dengan verifikasi admin
- Verifikasi data diri sebelum booking atau pasang kost
- Booking dengan persetujuan pemilik
- Chat realtime per booking

## Keamanan

- Row Level Security di semua tabel, hak kolom dibatasi
- Perubahan status hanya lewat fungsi database yang mengecek hak akses
- Harga booking diisi server
- Dokumen identitas di bucket privat, tautan 60 detik
- Batas kirim chat, audit log, header keamanan dan CSP

Temuan dan status: [SECURITY.md](SECURITY.md)

## Stack

Next.js, Tailwind CSS, Supabase (Postgres, Auth, Storage, Realtime), Vercel

## Menjalankan

```
cp .env.example .env.local   # isi URL dan publishable key Supabase
npm install
npm run dev
```

Migrasi database belum disertakan di repo ini.
