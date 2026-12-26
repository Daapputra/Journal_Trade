# Aurix Trade Hub — Trading Journal & AI Analytics

Aplikasi web **Jurnal Trading Modern + AI Hub** untuk mencatat eksekusi trading berbasis **R-Multiple**, menganalisis konsistensi psikologi & setup teknikal/ICT, serta terintegrasi dengan ekosistem AI (**Aurix Chatbot RAG** dan **Model Prediksi ML XAUUSD H1**).

---

## Tech Stack Utama

- **Frontend & Full-Stack Web:** Next.js 16 (App Router), React 19, TypeScript (`strict`), Tailwind CSS v4, Lucide Icons
- **Validasi Data:** Zod v4
- **Database & ORM:** Supabase PostgreSQL + Drizzle ORM (`postgres-js`)
- **Autentikasi & Keamanan:** Supabase Auth (`@supabase/ssr`), Next.js 16 `proxy.ts`, & PostgreSQL _Row-Level Security_ (RLS)
- **AI Service _(Tahap Integrasi)_:** Python FastAPI (`POST /chat` Aurix RAG & `POST /predict` XAUUSD Shadow Mode)

---

## Arsitektur Folder

Proyek menggunakan struktur _monorepo_ ringan yang memisahkan aplikasi web Next.js dan layanan AI Python, serta memisahkan tanggung jawab _Frontend_, _Backend_, dan _Database_ di dalam `web/src/`:

```text
Journal_Trade/
├── ai-service/                     # Layanan Python FastAPI (Aurix AI & ML XAUUSD)
└── web/                            # Aplikasi Web Utama (Next.js 16)
    ├── drizzle.config.ts           # Konfigurasi migrasi Drizzle Kit
    └── src/
        ├── proxy.ts                # Penjaga gerbang autentikasi rute (Next.js 16 Proxy)
        ├── app/
        │   ├── globals.css         # Design tokens (#111111, glassmorphism, warna semantik)
        │   ├── login/              # Halaman Masuk & Daftar Akun
        │   └── (dashboard)/        # Kelompok halaman terproteksi dengan Sidebar App Shell
        ├── components/             # [FRONTEND] Komponen UI interaktif (AuthForm, SidebarNav)
        ├── server/                 # [BACKEND] Server Actions & validasi Zod
        ├── db/                     # [DATABASE] Koneksi & skema 4 tabel Drizzle + RLS
        └── lib/                    # Utilitas, klien Supabase SSR, & fungsi kalkulasi murni
```

---

## Status Progres Pembangunan

- [x] **Fase 0 — Arsitektur & Fondasi Visual**
  - Inisialisasi monorepo (`web/` & `ai-service/`) dan pengaman `.gitignore` / `.env.example`.
  - Setup _Design Tokens_ tema gelap `#111111`, permukaan `.glass-card`, warna semantik (`profit`, `loss`, `neutral`, `accent`), dan tipografi angka lurus (`tabular-nums`).
- [x] **Fase 1 — Database, Keamanan RLS & Autentikasi**
  - Desain & sinkronisasi 4 tabel utama di Supabase: `profiles`, `trades`, `model_versions`, dan `ai_predictions`.
  - Aktivasi _Row-Level Security_ (RLS) langsung dari skema Drizzle agar data jurnal tiap pengguna terisolasi penuh.
  - Sistem Daftar Akun, Masuk, dan Keluar menggunakan Server Actions, validasi Zod, pembuatan baris `profiles` otomatis, serta proteksi halaman lewat `src/proxy.ts`.
- [x] **Fase 2.1 — Kerangka App Shell & Navigasi SaaS**
  - Layout `(dashboard)` dengan Sidebar responsif, pembacaan nama & modal awal akun langsung dari database, serta tombol Keluar.
- [ ] **Fase 2.2+ — MVP Jurnal Trading** _(Sedang Berjalan)_
  - Kalkulator otomatis `+/- R`, CRUD form input trade cepat, filter daftar trade, upload screenshot chart, & halaman detail trade.
- [ ] **Fase 3 — Dashboard Analitik Bento Grid**
  - Kartu metrik performa (Net R, Win Rate, Expectancy, Profit Factor, Max Drawdown), _Equity Curve_, dan kalender harian.
- [ ] **Fase 4 — Integrasi Chatbot Aurix AI**
  - Koneksi ke endpoint FastAPI `POST /chat`, halaman chat penuh, _floating drawer_, dan fitur evaluasi trade otomatis.
- [ ] **Fase 5 — Integrasi AI Lab XAUUSD (Shadow Mode)**
  - Koneksi ke endpoint prediksi H1 XAUUSD & perbandingan objektif sinyal model vs eksekusi manual.

---

## Cara Menjalankan Proyek (Lokal)

1. Masuk ke folder `web` dan instal paket:

   ```bash
   cd web
   npm install
   ```

2. Salin file `.env.example` menjadi `.env.local`, lalu isi dengan kredensial Supabase milikmu:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `DATABASE_URL` _(gunakan URI Session Pooler port `5432` dengan akhiran `?max_pipeline=1`)_

3. Dorong skema tabel & aturan RLS ke Supabase:

   ```bash
   npm run db:push
   ```

4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.
