# Superstore Discount & Profit Analytics

> **Mata Kuliah:** Kecerdasan Bisnis Analitik (KBA) — UAS 2025
> **Dataset:** [Kaggle — Sample Superstore](https://www.kaggle.com/datasets/vivek468/superstore-dataset-final)
> **Tech Stack:** Next.js 16 · TypeScript · TanStack Query · FastAPI · Pandas · Gemini AI

---

## 1. Latar Belakang & Rumusan Masalah

Diskon adalah pedang bermata dua dalam bisnis retail. Di satu sisi, diskon menarik volume penjualan; di sisi lain, diskon yang tidak terkontrol menggerus profit. Banyak retailer memberikan diskon secara seragam tanpa memahami **dampak spesifik per kategori, sub-kategori, atau produk individual**.

### Masalah yang Diselesaikan

| No | Masalah Bisnis | Pertanyaan Analitik |
|----|---|---|
| 1 | Diskon diberikan tanpa analisis dampak | Berapa korelasi diskon vs profit per kategori? |
| 2 | Tidak tahu kapan diskon justru merugikan | Di bucket diskon berapa margin menjadi negatif? |
| 3 | Keputusan diskon berdasarkan intuisi | Bagaimana proyeksi profit jika diskon diubah? |
| 4 | Tidak ada visibilitas tren temporal | Kapan bulan terbaik/terburuk untuk profit? |
| 5 | Sub-kategori rugi tersembunyi di data agregat | Sub-kategori mana yang margin-nya negatif? |

---

## 2. Tujuan Proyek

1. Membangun **data pipeline** end-to-end dari raw data → preprocessing → analytics
2. Menganalisis **hubungan diskon terhadap profit** secara granular (kategori, sub-kategori, produk)
3. Menyediakan **simulator diskon** untuk proyeksi what-if berbasis model elastisitas harga
4. Mengintegrasikan **AI (Gemini)** untuk rekomendasi bisnis berbasis data
5. Menyajikan semua insight dalam **dashboard interaktif** yang real-time dan responsif

---

## 3. Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────────┐
│                        DATA PIPELINE                            │
│                                                                 │
│  data/raw/              scripts/              data/processed/   │
│  ┌──────────────┐      ┌──────────────┐      ┌──────────────┐  │
│  │ Superstore   │─────>│ preprocess.py│─────>│ superstore   │  │
│  │ .csv (raw)   │      │ (6 tahap)    │      │ _processed   │  │
│  │ 9,994 rows   │      │              │      │ .csv         │  │
│  │ 21 kolom     │      │              │      │ 32 kolom     │  │
│  └──────────────┘      └──────────────┘      └──────────────┘  │
└─────────────────────────────────────────────────────────────────┘
          │                                          │
          │              ┌───────────────┐           │
          └─────────────>│   BACKEND     │<──────────┘
                         │   (FastAPI)   │
                         │               │
                         │ ┌───────────┐ │
                         │ │data_proc  │ │ ← Pandas engine
                         │ │essor.py   │ │
                         │ └───────────┘ │
                         │ ┌───────────┐ │
                         │ │ai_analyst │ │ ← Gemini AI
                         │ │.py        │ │
                         │ └───────────┘ │
                         │ ┌───────────┐ │
                         │ │discount   │ │ ← REST API routes
                         │ │.py        │ │
                         │ └───────────┘ │
                         └───────┬───────┘
                                 │ REST API (JSON)
                                 │ Port 8000
                         ┌───────┴───────┐
                         │   FRONTEND    │
                         │   (Next.js)   │
                         │               │
                         │ 6 Tab Views:  │
                         │ • Overview    │
                         │ • Kategori    │
                         │ • Simulasi    │
                         │ • Tren Waktu  │
                         │ • Produk      │
                         │ • AI Chat     │
                         │               │
                         │ Port 3000     │
                         └───────────────┘
```

---

## 4. Data Pipeline & Preprocessing

### 4.1 Sumber Data

- **Dataset:** Sample Superstore (Kaggle)
- **Format:** CSV, 9,994 baris × 21 kolom
- **Periode:** 3 Januari 2014 — 30 Desember 2017
- **Cakupan:** 3 kategori, 17 sub-kategori, 793 kota di USA

### 4.2 Tahapan Preprocessing (`scripts/preprocess.py`)

Pipeline preprocessing berjalan dalam **6 tahap** yang modular dan reproducible:

| Tahap | Fungsi | Deskripsi |
|-------|--------|-----------|
| 1 | `load_raw()` | Memuat CSV mentah dengan encoding `latin-1` |
| 2 | `normalize_columns()` | Standarisasi nama kolom (spasi → underscore, strip whitespace) |
| 3 | `parse_dates()` | Konversi `Order_Date` dan `Ship_Date` ke tipe `datetime` |
| 4 | `handle_missing_values()` | Deteksi & isi nilai kosong (numerik → 0, kategorik → "Unknown") |
| 4b | `remove_duplicates()` | Hapus baris duplikat identik |
| 5 | `engineer_features()` | Membuat 11 kolom turunan baru |
| 6 | `save_processed()` | Simpan hasil ke `data/processed/superstore_processed.csv` |

### 4.3 Feature Engineering (11 Kolom Baru)

| Kolom Baru | Formula / Logika | Tujuan |
|---|---|---|
| `Revenue` | = `Sales` | Alias untuk kejelasan semantik |
| `Margin` | = (`Profit` / `Revenue`) × 100 | Persentase margin laba |
| `Discount_Pct` | = `Discount` × 100 | Diskon dalam format persen |
| `Year_Month` | Dari `Order_Date` (format: "2016-01") | Agregasi tren bulanan |
| `Year` | Tahun dari `Order_Date` | Filter per tahun |
| `Month` | Bulan dari `Order_Date` | Analisis musiman |
| `Quarter` | Kuartal dari `Order_Date` | Agregasi kuartalan |
| `Day_of_Week` | Hari dalam minggu (Monday, Tuesday, ...) | Pola mingguan |
| `Ship_Duration` | = `Ship_Date` - `Order_Date` (hari) | Analisis lama pengiriman |
| `Discount_Bucket` | Kategorisasi: 0%, 1-10%, 11-20%, 21-30%, 30%+ | Binning diskon |
| `Is_Profitable` | 1 jika `Profit` > 0, else 0 | Flag profitabilitas |

### 4.4 Menjalankan Preprocessing

```bash
python scripts/preprocess.py
```

**Output:**
```
============================================================
  Superstore Data Preprocessing Pipeline
============================================================

[1/6] Loaded 9994 rows  ×  21 columns from raw CSV
[2/6] Normalized column names -> [...]
[3/6] Parsed dates -- range: 2014-01-03 to 2017-12-30
[4/6] No missing values found [OK]
[4b/6] No duplicate rows found [OK]
[5/6] Engineered 11 new features
[6/6] Saved processed data -> data/processed/superstore_processed.csv (2.73 MB)

============================================================
  PREPROCESSING COMPLETE — DATASET SUMMARY
============================================================
  Rows           : 9,994
  Columns        : 32
  Date Range     : 2014-01-03 to 2017-12-30
  Categories     : 3  ['Furniture', 'Office Supplies', 'Technology']
  Sub-Categories : 17
  Total Revenue  : $2,297,200.86
  Total Profit   : $286,397.02
  Avg Discount   : 15.62%
  Avg Margin     : 12.03%
  Avg Ship Days  : 4.0 days
============================================================
```

---

## 5. Backend (FastAPI)

### 5.1 Komponen Utama

| File | Peran | LOC |
|---|---|---|
| `main.py` | Entry point, CORS, lifespan (load data saat startup) | 50 |
| `services/data_processor.py` | **Core engine** — semua logika bisnis Pandas | ~400 |
| `services/ai_analyst.py` | Integrasi Gemini AI untuk insight otomatis | 134 |
| `routers/discount.py` | REST API endpoints (9 routes) | 186 |

### 5.2 Fungsi Analitik di `data_processor.py`

| Fungsi | Output | Digunakan Oleh |
|---|---|---|
| `load_data()` | Load processed CSV, fallback ke raw | Startup (lifespan) |
| `get_summary()` | KPI cards + breakdown per kategori + distribusi diskon | Tab Overview |
| `get_category_detail(cat)` | Margin per bucket diskon + sub-kategori breakdown | Tab Kategori |
| `simulate_discount(adj)` | Proyeksi revenue & profit berdasarkan model elastisitas | Tab Simulasi |
| `simulate_product_discount(name, disc)` | Simulasi dampak diskon untuk 1 produk spesifik | Tab Simulasi |
| `get_monthly_trends()` | Tren bulanan revenue, profit, diskon + per kategori | Tab Tren |
| `get_top_products(...)` | Top N produk dengan sort & filter | Tab Produk |
| `get_ai_context()` | Statistik komprehensif untuk konteks AI | AI Chat |

### 5.3 Model Elastisitas Harga (Simulasi)

Sistem menggunakan **model elastisitas berbasis korelasi historis** untuk proyeksi what-if:

```
Elastisitas = Correlation(Discount, Profit) × (σ_profit / σ_discount)

Projected_Revenue = Baseline_Revenue × (1 + ΔDiscount × 0.5)
Projected_Profit  = Baseline_Profit + (Elastisitas × ΔDiscount × N_orders)
```

Dimana:
- `ΔDiscount` = selisih diskon baru vs rata-rata historis
- Faktor `0.5` = asumsi 50% diskon mendorong volume
- `N_orders` = jumlah order dalam kategori/produk

### 5.4 Integrasi AI (Gemini)

Kelas `DiscountAnalyst` menggunakan **Gemini Flash** untuk:
- Menjawab pertanyaan bisnis pengguna secara kontekstual
- Menerima injeksi data statistik lengkap sebagai context
- Menjawab dalam **Bahasa Indonesia**
- 4 quick insight cards: over-discounting alert, optimal range, seasonal patterns, action plan

---

## 6. API Endpoints

| # | Endpoint | Method | Deskripsi | Response |
|---|---|---|---|---|
| 1 | `/api/summary` | GET | KPI & distribusi diskon | JSON: revenue, profit, margin, categories |
| 2 | `/api/category/{cat}` | GET | Detail per kategori | JSON: bucket stats, sub-category breakdown |
| 3 | `/api/simulate` | POST | Simulasi diskon per kategori | JSON: projected vs baseline per kategori |
| 4 | `/api/simulate-product` | POST | Simulasi diskon per produk | JSON: projected profit 1 produk |
| 5 | `/api/trends` | GET | Tren bulanan | JSON: monthly + category_monthly |
| 6 | `/api/products` | GET | Daftar produk + sort/filter | JSON: array produk dengan metrik |
| 7 | `/api/ai-chat` | POST | Tanya AI bisnis analyst | JSON: {question, answer} |
| 8 | `/api/ai-insights` | GET | 4 quick insight cards | JSON: array insights |
| 9 | `/api/upload` | POST | Upload CSV baru | JSON: message + row count |
| 10 | `/api/categories` | GET | List kategori | JSON: array string |

---

## 7. Frontend (Next.js)

### 7.1 Tech Stack Frontend

| Library | Versi | Peran |
|---|---|---|
| Next.js | 16.2.4 | Framework React (App Router) |
| React | 19.2.4 | UI library |
| TypeScript | ^5 | Type safety |
| TanStack Query | ^5 | Data fetching, caching, auto-refetch |
| Recharts | ^3 | Grafik & visualisasi data |
| Framer Motion | ^12 | Animasi & transisi halus |
| Tailwind CSS | ^4 | Styling utility-first |
| Zustand | ^5 | State management |
| Lucide React | ^1 | Ikon vektor |
| shadcn/ui | ^4 | Komponen UI premium |

### 7.2 Fitur Dashboard (6 Tab)

#### Tab 1 — Overview
- **4 KPI Cards:** Total Revenue, Total Profit, Avg Discount, Margin
- **Bar Chart:** Revenue vs Profit per Kategori
- **Donut Chart:** Distribusi order per bucket diskon

#### Tab 2 — Per Kategori
- Detail breakdown per kategori yang dipilih
- Tabel margin per bucket diskon
- Sub-kategori dengan revenue, profit, dan avg discount

#### Tab 3 — Simulasi Diskon
- **Simulasi Kategori:** Slider diskon per kategori → proyeksi dampak
- **Simulasi Produk:** Cari produk spesifik → atur diskon → lihat dampak granular
- Warning otomatis jika diskon menekan profit
- Indikator: baseline vs projected, delta profit, elastisitas

#### Tab 4 — Tren Waktu
- Line chart tren bulanan: revenue, profit, avg discount
- Breakdown per kategori per bulan
- Identifikasi bulan terbaik dan terburuk

#### Tab 5 — Produk
- Tabel top produk dengan sort: revenue, profit, margin, discount, quantity
- Filter per kategori
- Detail per produk: sub-kategori, order count, margin

#### Tab 6 — Rekomendasi AI
- 4 Quick Insight Cards (pre-computed themes)
- Chat interaktif dengan AI Analyst (Gemini)
- AI menjawab dalam Bahasa Indonesia berdasarkan data real

### 7.3 Desain UI

- **Glassmorphism** cards dengan backdrop-blur
- **Emerald** sebagai warna primer (branding konsisten)
- **Sidebar** navigasi dengan animasi transisi
- **Responsive** layout (mobile + desktop)
- **Dark/light** mode ready via CSS variables
- Micro-animations pada hover, loading states, dan tab transitions

---

## 8. Struktur Proyek

```
kba-uas/
├── data/
│   ├── raw/                          ← Dataset mentah (git-ignored)
│   │   └── Sample - Superstore.csv
│   ├── processed/                    ← Hasil preprocessing (git-ignored)
│   │   └── superstore_processed.csv
│   └── superstore.csv                ← Copy untuk backward compatibility
│
├── scripts/
│   └── preprocess.py                 ← Pipeline preprocessing (6 tahap)
│
├── backend/                          ← FastAPI Python Backend
│   ├── main.py                       ← Entry point + CORS + lifespan
│   ├── requirements.txt              ← Dependencies Python
│   ├── .env                          ← API key Gemini (git-ignored)
│   ├── services/
│   │   ├── data_processor.py         ← Core Pandas analytics engine
│   │   └── ai_analyst.py             ← Gemini AI integration
│   └── routers/
│       └── discount.py               ← 10 REST API endpoints
│
├── frontend/                         ← Next.js TypeScript Frontend
│   ├── package.json
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx            ← Root layout + sidebar
│   │   │   ├── page.tsx              ← Dashboard utama + KPI cards
│   │   │   └── globals.css           ← Design system (glassmorphism)
│   │   ├── components/
│   │   │   ├── sidebar.tsx           ← Navigasi sidebar
│   │   │   ├── tabs/
│   │   │   │   ├── OverviewTab.tsx   ← Grafik overview
│   │   │   │   ├── CategoryTab.tsx   ← Detail per kategori
│   │   │   │   ├── SimulationTab.tsx ← Simulator diskon
│   │   │   │   ├── TrendsTab.tsx     ← Tren waktu
│   │   │   │   ├── ProductsTab.tsx   ← Daftar produk
│   │   │   │   └── AITab.tsx         ← Chat AI analyst
│   │   │   └── ui/                   ← shadcn/ui components
│   │   └── lib/
│   │       ├── api.ts                ← API client functions
│   │       ├── query-provider.tsx    ← TanStack Query provider
│   │       └── utils.ts             ← Utilities
│   └── ...
│
├── ml/
│   └── notebooks/                    ← (Reserved) Jupyter notebooks
│
├── draft/                            ← Dokumen perencanaan awal
│
├── .gitignore
└── README.md                         ← Dokumentasi ini
```

---

## 9. Cara Menjalankan

### 9.1 Prerequisites

- Python 3.12+
- Node.js 18+
- npm

### 9.2 Setup & Run

```bash
# 1. Clone repository
git clone <repo-url>
cd kba-uas

# 2. Jalankan preprocessing (sekali saja)
python scripts/preprocess.py

# 3. Setup & jalankan backend
cd backend
pip install -r requirements.txt
# Buat file .env berisi: GEMINI_API_KEY=<your-key>
uvicorn main:app --reload --port 8000

# 4. Setup & jalankan frontend (terminal baru)
cd frontend
npm install
npm run dev
# Buka http://localhost:3000
```

### 9.3 Data Flow Saat Startup

```
1. User menjalankan: python scripts/preprocess.py
   → data/raw/Sample - Superstore.csv → data/processed/superstore_processed.csv

2. User menjalankan: uvicorn main:app
   → lifespan() memanggil load_data()
   → Load data/processed/superstore_processed.csv (prioritas)
   → Fallback ke data/superstore.csv jika processed tidak ada

3. User membuka: http://localhost:3000
   → Frontend fetch /api/summary via TanStack Query
   → Dashboard menampilkan KPI cards + grafik
```

---

## 10. Ringkasan Temuan Bisnis

Berdasarkan analisis terhadap 9,994 transaksi Superstore (2014–2017):

| Metrik | Nilai |
|---|---|
| Total Revenue | $2,297,200.86 |
| Total Profit | $286,397.02 |
| Overall Margin | 12.47% |
| Rata-rata Diskon | 15.62% |
| Avg Shipping Duration | 4.0 hari |

### Insight Kunci:

1. **Korelasi negatif** antara diskon dan profit di semua kategori — semakin tinggi diskon, semakin rendah profit
2. **Sub-kategori rugi** teridentifikasi melalui margin negatif (e.g., Tables, Bookcases)
3. **Bucket diskon 30%+** secara konsisten menghasilkan margin negatif
4. **Technology** memiliki margin tertinggi, **Furniture** paling rentan terhadap diskon berlebihan
5. **Simulasi** menunjukkan penurunan diskon sebesar 5% bisa meningkatkan profit signifikan

---

## 11. Tech Stack Summary

```
┌─────────────────────────────────────────────┐
│              TECH STACK                     │
├─────────────────────────────────────────────┤
│                                             │
│  FRONTEND          BACKEND        DATA      │
│  ─────────         ───────        ────      │
│  Next.js 16        FastAPI        Pandas    │
│  React 19          Python 3.12    NumPy     │
│  TypeScript 5      Pydantic       CSV       │
│  TanStack Query    Uvicorn                  │
│  Recharts 3                       AI        │
│  Framer Motion     PREPROCESSING  ────      │
│  Tailwind CSS 4    ──────────────  Gemini   │
│  shadcn/ui         Pandas          Flash    │
│  Zustand           NumPy                    │
│  Lucide Icons                               │
│                                             │
└─────────────────────────────────────────────┘
```

---

> **UAS Kecerdasan Bisnis Analitik 2025**
> Dashboard Analisis Diskon & Profit — Superstore Dataset
