# 📦 SmartReview Analytics
**Analisis Review Produk E-Commerce Berbasis Unstructured Data Mining & Deep Learning**

> Mata Kuliah: Kecerdasan Bisnis Analitik | Presentasi: 7 Mei 2025
> Tech Stack: Next.js · TypeScript · TanStack Query · FastAPI · PyTorch

---

## 1. Latar Belakang

Pertumbuhan e-commerce di Indonesia dalam beberapa tahun terakhir mengalami lonjakan yang sangat signifikan. Platform seperti Tokopedia dan Shopee menjadi ladang data yang luar biasa — jutaan ulasan produk, foto listing, dan rating tersebar setiap harinya. Namun, sebagian besar seller dan pelaku bisnis belum mampu mengolah data mentah tersebut menjadi insight yang actionable.

Data ulasan produk merupakan salah satu bentuk unstructured data yang paling kaya informasi bisnis. Teks ulasan mengandung sentimen, keluhan, pujian, dan saran dari pelanggan nyata. Foto produk mencerminkan kualitas presentasi listing yang memengaruhi keputusan pembelian. Tanpa analisis mendalam, kedua jenis data ini hanya menjadi angka tanpa makna.

**Masalah bisnis yang dihadapi:**
- Seller tidak tahu produk mana yang paling sering dikomplain dan kenapa
- Tidak ada sistem yang membaca ribuan ulasan secara otomatis
- Foto produk berkualitas rendah tidak terdeteksi sebagai penyebab penurunan penjualan
- Keputusan bisnis masih berbasis intuisi, bukan data
- Kompetitor lebih unggul karena mampu membaca tren pasar lebih cepat

---

## 2. Tujuan Proyek

1. Membangun sistem analisis sentimen otomatis dari teks ulasan produk menggunakan NLP
2. Mendeteksi kualitas foto produk (blur, gelap, komposisi buruk) menggunakan CNN
3. Mengklasifikasikan keluhan pelanggan ke dalam kategori bisnis yang relevan menggunakan Clustering
4. Menyajikan insight dalam bentuk dashboard interaktif yang mudah dipahami
5. Memberikan rekomendasi aksi bisnis berdasarkan temuan data

---

## 3. Ide & Solusi

SmartReview Analytics adalah platform Business Intelligence yang menganalisis tiga jenis unstructured data secara bersamaan: teks ulasan, foto produk, dan rating — lalu menghasilkan insight terpadu dalam satu dashboard.

### 3.1 Arsitektur Solusi

| Komponen | Teknologi / Metode | Output |
|---|---|---|
| Analisis Teks Ulasan | NLP — IndoBERT / VADER + NLTK | Skor sentimen (positif/negatif/netral) |
| Deteksi Kualitas Foto | CNN — MobileNetV2 / ResNet50 | Label: bagus / blur / gelap / buruk |
| Clustering Keluhan | K-Means / LDA Topic Modeling | Kategori: pengiriman, kualitas, dll |
| Dashboard & Visualisasi | Next.js + TanStack Query + Recharts | Grafik interaktif, filter, export |
| Data Pipeline | Python — Pandas, Scikit-learn, PyTorch | ETL & preprocessing otomatis |

### 3.2 Alur Sistem

| Tahap | Proses | Keterangan |
|---|---|---|
| 1 — Input Data | Upload CSV / JSON / Scraping | Dataset Kaggle atau scraping manual |
| 2 — Preprocessing | Cleaning, tokenisasi, resize gambar | Python pipeline otomatis |
| 3 — Analisis | NLP + CNN + Clustering berjalan paralel | Model dijalankan di backend |
| 4 — Agregasi | Gabungkan hasil 3 model per produk | Score terpadu per SKU |
| 5 — Visualisasi | Dashboard real-time via API | Next.js + TanStack Query |
| 6 — Rekomendasi | Business insight otomatis | Tampil sebagai alert & card di UI |

---

## 4. Fitur Utama

### 4.1 Sentiment Analysis Dashboard
- Grafik tren sentimen produk per waktu (harian, mingguan, bulanan)
- Score sentimen positif / negatif / netral per produk
- Word cloud dari kata yang paling sering muncul dalam keluhan
- Alert otomatis jika sentimen negatif melonjak drastis
- **Business value:** Seller tahu kapan dan kenapa pelanggan kecewa

### 4.2 Image Quality Checker
- Deteksi otomatis: foto blur, pencahayaan buruk, background berantakan
- Score kualitas foto 0–100 per listing produk
- Rekomendasi perbaikan: "Foto terlalu gelap, tambahkan pencahayaan"
- Benchmark kualitas foto vs kompetitor di kategori yang sama
- **Business value:** CTR listing naik setelah foto diperbaiki

### 4.3 Complaint Categorization
- Clustering otomatis keluhan ke kategori: Pengiriman, Kualitas Produk, Harga, Layanan CS, Kemasan
- Pie chart proporsi keluhan per kategori
- Drill-down: klik kategori → lihat review asli yang masuk cluster itu
- Ranking produk berdasarkan kategori keluhan paling kritis
- **Business value:** Seller prioritaskan perbaikan yang paling impactful

### 4.4 Business Insight & Recommendation Engine
- Summary card per produk: health score, top issue, recommended action
- Prioritas aksi bisnis berdasarkan impact score
- Komparasi performa produk dalam satu kategori
- Export laporan PDF / Excel untuk meeting tim
- **Business value:** Keputusan bisnis berdasarkan data, bukan intuisi

---

## 5. Tech Stack

### 5.1 Frontend (Dashboard)

| Library / Tool | Peran | Alasan Dipilih |
|---|---|---|
| Next.js 14 | Framework utama (App Router) | SSR + SSG, routing mudah, production-ready |
| TypeScript | Type safety di seluruh codebase | Hindari runtime error, lebih maintainable |
| TanStack Query | Data fetching & caching | Auto refetch, loading states, devtools |
| Recharts / Chart.js | Visualisasi data & grafik | Komponen chart siap pakai di React |
| Tailwind CSS | Styling UI | Cepat, konsisten, responsive |
| Zustand | State management | Lightweight, mudah dipakai |

### 5.2 Backend & AI/ML

| Library / Tool | Peran | Alasan Dipilih |
|---|---|---|
| Python (FastAPI) | REST API backend | Cepat, async, cocok untuk ML serving |
| PyTorch / TensorFlow | Training model CNN | Ekosistem ML terlengkap |
| HuggingFace Transformers | NLP & IndoBERT | Model bahasa Indonesia tersedia |
| Scikit-learn | Clustering (K-Means, LDA) | Simple, dokumentasi lengkap |
| Pandas / NumPy | Data preprocessing | Standard data science stack |
| OpenCV / Pillow | Preprocessing gambar | Resize, filter, augmentasi foto |

---

## 6. Dataset

| Dataset | Sumber | Konten |
|---|---|---|
| Indonesian Product Reviews | Kaggle / Google Dataset Search | Teks ulasan + rating (Bahasa Indonesia) |
| Tokopedia/Shopee Reviews | Web scraping (BeautifulSoup) | Review, foto, harga, rating live |
| Product Images | Hasil scraping listing | Foto produk dari berbagai kategori |
| Amazon Product Reviews | Kaggle (English fallback) | Backup jika dataset lokal terbatas |

> **Tips:** Mulai dengan dataset Kaggle untuk sprint pertama. Minimal 1.000–5.000 ulasan untuk clustering bermakna, dan minimal 500 foto produk untuk CNN kualitas gambar.

---

## 7. Timeline Pengerjaan (3 Minggu)

### Minggu 1 — Foundation & Data (23–30 Apr)

| Hari | Task | Output |
|---|---|---|
| Hari 1–2 | Setup repo, Next.js + FastAPI boilerplate | Project structure siap |
| Hari 2–3 | Download dataset Kaggle, eksplorasi awal (EDA) | Notebook EDA selesai |
| Hari 3–4 | Preprocessing teks: cleaning, tokenisasi, stopword | Dataset bersih siap training |
| Hari 4–5 | Preprocessing gambar: resize, normalisasi, augmentasi | Image dataset siap training |
| Hari 6–7 | Wireframe dashboard & desain UI awal | Mockup / Figma selesai |

### Minggu 2 — Modeling & Backend (1–4 Mei)

| Hari | Task | Output |
|---|---|---|
| Hari 1–2 | Training NLP model (sentimen analysis) | Model dengan akurasi >75% |
| Hari 2–3 | Training CNN model (kualitas foto) | Model klasifikasi foto selesai |
| Hari 3 | K-Means clustering keluhan | Kategori keluhan terdefinisi |
| Hari 4 | Build FastAPI endpoints (REST API) | API siap dikonsumsi frontend |
| Hari 4 | Integrasi TanStack Query di frontend | Data fetching dari API berjalan |

### Minggu 3 — Dashboard & Presentasi (5–7 Mei)

| Hari | Task | Output |
|---|---|---|
| Hari 1 | Build komponen chart & visualisasi di Next.js | Grafik sentimen, pie chart, dll |
| Hari 1–2 | Dashboard lengkap: semua fitur terintegrasi | Dashboard running end-to-end |
| Hari 2 | Business insight cards & recommendation engine | Rekomendasi aksi per produk |
| Hari 3 | Testing, bug fixing, polish UI | Aplikasi stabil & siap demo |
| Hari 3 | Buat slide presentasi | Slide 15–20 halaman siap |
| **7 Mei** | **PRESENTASI** | **Demo live di depan dosen** |

---

## 8. Struktur Proyek

```
smartreview-analytics/
├── frontend/               ← Next.js + TypeScript
│   ├── app/               ← App Router pages
│   │   ├── dashboard/     ← Dashboard utama
│   │   ├── products/      ← Detail per produk
│   │   └── api/           ← API routes (proxy ke FastAPI)
│   ├── components/
│   │   ├── charts/        ← Recharts components
│   │   ├── sentiment/     ← Sentiment cards
│   │   └── image-quality/ ← Photo analyzer UI
│   ├── hooks/             ← TanStack Query hooks
│   └── types/             ← TypeScript interfaces
│
├── backend/               ← FastAPI (Python)
│   ├── models/            ← ML model files (.pt, .pkl)
│   ├── routers/           ← API endpoints
│   │   ├── sentiment.py
│   │   ├── image.py
│   │   └── cluster.py
│   ├── services/          ← Business logic
│   └── main.py
│
├── ml/                    ← Notebooks & training
│   ├── notebooks/         ← EDA & eksperimen
│   ├── train_nlp.py
│   ├── train_cnn.py
│   └── clustering.py
│
└── data/
    ├── raw/               ← Dataset mentah
    └── processed/         ← Data bersih siap pakai
```

---

## 9. API Contract (Frontend ↔ Backend)

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/api/products` | GET | Daftar semua produk dengan health score |
| `/api/products/:id/sentiment` | GET | Sentimen analysis produk tertentu |
| `/api/products/:id/image-quality` | GET | Score kualitas foto produk |
| `/api/products/:id/complaints` | GET | Cluster keluhan per produk |
| `/api/products/:id/recommendations` | GET | Rekomendasi aksi bisnis |
| `/api/upload/dataset` | POST | Upload CSV dataset baru |

---

## 10. Business Impact yang Diharapkan

| Stakeholder | Problem Sebelumnya | Solusi dengan SmartReview |
|---|---|---|
| Seller / UMKM | Tidak tahu kenapa penjualan turun | Dashboard keluhan & sentimen real-time |
| Tim Marketing | Tidak bisa ukur brand health | Score sentimen tren dari waktu ke waktu |
| Tim Produk | Tidak tahu fitur apa yang perlu diperbaiki | Clustering keluhan per kategori spesifik |
| Manajemen | Laporan manual, lambat, tidak akurat | Export laporan otomatis, data-driven |
| Photographer/Designer | Tidak tahu foto mana yang kurang | Image quality score + rekomendasi spesifik |

---

## 11. Tips Presentasi (7 Mei)

**Struktur Slide yang Direkomendasikan (12 slide):**
1. Cover & judul proyek
2. Problem Statement: masalah bisnis nyata yang dihadapi seller
3. Solusi Overview: arsitektur tingkat tinggi
4. Demo Dashboard (screenshot / live demo)
5. NLP Sentiment Analysis: cara kerja + contoh hasil
6. CNN Image Quality: cara kerja + contoh hasil
7. Clustering Keluhan: visualisasi cluster
8. Business Insight: rekomendasi yang dihasilkan sistem
9. Tech Stack & Arsitektur Sistem
10. Tantangan & Solusi Teknis
11. Business Impact & Kesimpulan
12. Q&A

**Tips kunci saat presentasi:**
- Mulai dengan cerita nyata: *"Bayangkan kamu seller dengan 1.000 ulasan..."*
- Demo live lebih powerful dari slide — siapkan data dummy yang menarik
- Tunjukkan angka business impact: *"Kualitas foto naik → CTR naik X%"*
- Jelaskan pilihan teknologi dengan alasan bisnis, bukan teknis semata
- Siapkan jawaban: Kenapa Next.js? Kenapa TanStack Query? Bagaimana scalability-nya?

---

> Semangat! 🚀 3 minggu cukup — kunci sukses ada di eksekusi yang fokus dan terstruktur.
