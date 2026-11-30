# Panduan Deployment & Auto-Update Kodpen Coffee (Vercel & Supabase)

## 1. Setup Database Supabase
1. Buka dashboard Supabase di [https://supabase.com](https://supabase.com).
2. Buat project baru (misal: `kodpen-coffee`).
3. Buka menu **SQL Editor**, salin seluruh isi file `supabase_schema.sql`, lalu klik **Run**.
4. Masuk ke **Project Settings** -> **API**, salin:
   - **Project URL**
   - **anon public key**

## 2. Deploy Pertama Kali ke Vercel (Terhubung ke GitHub)
1. Buat repository di [GitHub](https://github.com/new) (misal: `kodpen-coffee`).
2. Upload / push source code project ini ke GitHub.
3. Buka [https://vercel.com](https://vercel.com) dan klik **Add New Project**.
4. Pilih repository `kodpen-coffee` dari akun GitHub Anda.
5. Pada bagian **Environment Variables**, masukkan:
   - `NEXT_PUBLIC_SUPABASE_URL` = *(Project URL Supabase Anda)*
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = *(Anon Public Key Supabase Anda)*
6. Klik **Deploy**. Website Anda akan langsung online.

## 3. Sistem Update Otomatis (CI/CD Otomatis Tanpa Deploy Manual)
Setelah Vercel terhubung ke repository GitHub:
- **Setiap kali Anda push code (`git push`) atau mengedit file langsung di GitHub**, Vercel akan **otomatis mendeteksi perubahan, meng-compile, dan men-deploy versi terbaru dalam waktu ~30 detik**.
- Anda **tidak perlu lagi membuka dashboard Vercel** untuk deploy manual.

## 4. Arsitektur Hemat Usage (Supabase & Vercel Free Tier)
Project Kodpen Coffee didesain seringan mungkin agar tidak memakan kuota Supabase dan Vercel:
1. **Atomic 1-Call RPC (`process_pos_transaction`)**:
   - Seluruh transaksi kasir (catat struk, kurangi stok produk, hitung & potong resep bahan baku, catat log mutasi) diproses dalam **1 kali panggil database saja**.
   - Menghindari puluhan query individual yang biasanya menghabiskan kuota request Supabase.
2. **Client-Side Smart Caching**:
   - Katalog produk dan bahan baku dicache di browser (LocalStorage / State).
   - Kasir memilih menu, menambah keranjang, dan mencari produk 100% berjalan di memori browser tanpa menyentuh server database.
3. **Egress-Safe Pagination**:
   - Riwayat transaksi dibatasi 50 transaksi terbaru untuk mencegah konsumsi bandwidth data keluar (*egress*).
4. **Optimasi Vercel Static/Edge**:
   - Build Next.js menghasilkan halaman statis pra-render ultra-cepat (hanya ~85 kB), menggunakan hampir 0% CPU serverless execution time di Vercel.
