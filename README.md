# Stok Pintar AI — Siap Deploy ke Vercel

Dashboard Next.js yang menggunakan hasil prediksi dari file ZIP sumber.

## Menjalankan di komputer

1. Install Node.js versi LTS.
2. Buka folder proyek ini di Antigravity / VS Code.
3. Jalankan:

```bash
npm install
npm run dev
```

4. Buka http://localhost:3000

## Deploy ke Vercel

1. Buat repository baru di GitHub.
2. Upload seluruh isi folder proyek ini (package.json, app, public, dan file konfigurasi) ke root repository.
3. Di https://vercel.com, pilih **Add New → Project**.
4. Import repository GitHub tersebut.
5. Framework Preset: Next.js; Build Command: `npm run build`; Output Directory biarkan default.
6. Klik **Deploy**.

Setiap push/commit ke branch production akan memicu deployment baru.

## Data yang dipakai

- `public/data/dashboard_data.json`: ringkasan dashboard, tanggal, data aktual/prediksi, dan metrik evaluasi.
- `public/data/rekomendasi_7hari.csv`: 500 baris rekomendasi stok.

Website ini menampilkan hasil yang sudah dihitung sebelumnya. Model `model_lstm_v1.keras` tidak dijalankan di Vercel; model tersebut disimpan sebagai artefak eksperimen di ZIP sumber. Untuk memperbarui hasil dashboard, ganti file JSON/CSV di `public/data` dengan hasil ekspor terbaru lalu push ulang ke GitHub.

## Catatan interpretasi

Dataset sumber mencatat periode uji Oktober–Desember 2017 dan prediksi 1–7 Januari 2018. Kolom `stok_saat_ini_simulasi` adalah nilai simulasi pada file sumber, bukan koneksi stok real-time.
