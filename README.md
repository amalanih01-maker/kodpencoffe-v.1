# Kodpen Coffee — Multi-Outlet POS & RBAC

Sistem Kasir (Point of Sale) modern, ultra-ringan untuk Kodpen Coffee, dioptimalkan khusus untuk deployment Vercel dengan database Supabase Free Tier tanpa menghabiskan kuota.

## Fitur Utama
- **Multi-Outlet RBAC**: Akses kasir terkunci per cabang, Superadmin dapat mengelola seluruh cabang.
- **Manajemen Stok Real-time**: Kapsul stok per outlet dengan tombol cepat Restock (+) dan Edit/Koreksi (Pensil).
- **Stok Bahan Baku & Resep Otomatis (BOM)**: Stok kopi, susu, sirup, cup otomatis terpotong saat porsi terjual di kasir.
- **Dual Mode (Offline/Demo & Cloud)**: Berjalan mulus di local storage bahkan saat belum terhubung ke Supabase.
- **Ultra-lightweight RPC**: 1 panggilan API untuk seluruh alur transaksi kasir.

## Menjalankan di Localhost
```bash
npm install
npm run dev
```
Akses di browser: `http://localhost:3000`

## Akun Demo
- **Superadmin**: `superadmin` / `admin123`
- **Kasir 1 (Pusat)**: `kasir1` / `kasir123`
- **Kasir 2 (Timur)**: `kasir2` / `kasir123`
- **Kasir 3 (Barat)**: `kasir3` / `kasir123`
