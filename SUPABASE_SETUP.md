# Setup Supabase

## 1. Rapikan environment

File `.env.local` sekarang sudah memakai nama variabel yang benar untuk aplikasi ini:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `API_FOOTBALL_BASE_URL`
- `API_FOOTBALL_KEY`
- `CRON_SECRET`

Isi yang masih perlu Anda lengkapi:

- `SUPABASE_SERVICE_ROLE_KEY`
- `API_FOOTBALL_KEY`
- `CRON_SECRET`

Untuk `API_FOOTBALL_SEASON_OVERRIDE`, biarkan kosong dulu kalau Anda ingin UI mengikuti musim aktif. Isi variabel itu hanya untuk demo historis, karena override global akan mendorong cache ke musim lama.

Untuk cek cepat apakah nama env sudah cocok dengan aplikasi, jalankan:

```powershell
cd D:\Data\fans_inter
npm run check:env
```

## 2. Install Supabase CLI

CLI belum terpasang di mesin ini saat dicek dari workspace. Setelah Supabase CLI tersedia, jalankan command berikut dari root project ini:

```powershell
cd D:\Data\fans_inter
supabase login
supabase link --project-ref sgxlzaiiuempdnooipzi
supabase db push
```

Repo ini sekarang juga sudah punya file konfigurasi lokal Supabase di `supabase/config.toml`, jadi port dan pengaturan dasarnya sudah siap dipakai kalau nanti Anda ingin menjalankan workflow lokal Supabase.

Perintah `supabase db push` akan menerapkan migration berikut ke project yang sudah dilink:

- `supabase/migrations/20260423214000_initial.sql`
- `supabase/migrations/20260423222000_rls_realtime.sql`
- `supabase/migrations/20260423223000_seed_inter_official.sql`

## 3. Regenerate tipe database

Setelah migration berhasil masuk ke project Supabase, regenerate tipe TypeScript:

```powershell
cd D:\Data\fans_inter
supabase gen types typescript --linked | Out-File -Encoding utf8 types/database.ts
```

## 4. Verifikasi lokal

Setelah env server-only terisi dan migration sudah dipush:

```powershell
cd D:\Data\fans_inter
npm run check:env
npm run build
```

## 5. Catatan penting

- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` aman untuk sisi client, tetapi karena key itu sempat tampil di chat, lebih aman dirotasi jika ini project aktif.
- `SUPABASE_SERVICE_ROLE_KEY` harus tetap server-only dan jangan diberi prefix `NEXT_PUBLIC_`.
- `API_FOOTBALL_KEY` juga harus server-only.
- `CRON_SECRET` sebaiknya berupa string acak panjang untuk route cron dan revalidate internal.
- Tambahkan `http://localhost:3000/auth/confirm` dan domain production Anda dengan path `/auth/confirm` ke daftar Redirect URLs di Supabase Auth, supaya verifikasi email dan reset password mengarah ke route konfirmasi yang benar.
- Seed Inter yang ada sekarang memakai data editorial resmi Inter untuk artikel dan fixture bootstrap, sementara integer `api_football_id` dan `api_fixture_id` masih placeholder development yang konsisten sampai mapping upstream final dipasang.
