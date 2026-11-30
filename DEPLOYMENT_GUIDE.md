# Panduan Deployment ke Vercel & Supabase

## 1. Setup Supabase
1. Buka dashboard Supabase Anda di [https://supabase.com](https://supabase.com).
2. Buat project baru.
3. Buka menu **SQL Editor**, lalu paste dan jalankan seluruh isi file `supabase_schema.sql`.
4. Buka menu **Project Settings** -> **API**, salin:
   - **Project URL**
   - **anon public key**

## 2. Deploy ke Vercel
### Cara 1: Menggunakan Vercel Dashboard (Rekomendasi)
1. Push repository ini ke GitHub.
2. Buka [https://vercel.com](https://vercel.com) dan pilih **Add New Project**.
3. Import repository GitHub Anda.
4. Pada bagian **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL` = (Project URL Anda)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = (Anon Public Key Anda)
5. Klik **Deploy**.

### Cara 2: Menggunakan Vercel CLI
```bash
npm install -g vercel
vercel
```

## 3. Optimasi Hemat Limit Kuota Supabase
- **Atomic 1-Call Checkout**: Pemotongan stok produk, bahan baku, pencatatan mutasi, dan transaksi dilakukan dalam 1 panggilan RPC (`process_pos_transaction`).
- **Client Cache SWR**: Master produk dan bahan baku dicache secara lokal sehingga kasir tidak membebani database Supabase pada setiap klik.
- **Paginasi Transaksi**: Riwayat dibatasi 50 transaksi terakhir untuk menghemat bandwidth (egress).
