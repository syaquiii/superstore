# SmartReview Analytics - Frontend Documentation

## Technology Stack
- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS + Framer Motion (Animations)
- **Charts:** Recharts
- **Data Fetching:** TanStack Query (React Query)
- **Icons:** Lucide React

## Dashboard Features

### 1. Unified Dashboard Overview
Menampilkan KPI utama dalam kartu-kartu yang elegan dengan visualisasi Glassmorphism.

### 2. Complaints Tab (Deep Dive)
- **Cluster Bar Chart:** Menunjukkan distribusi masalah terbesar.
- **Interactive Cluster Cards:** Setiap klaster masalah dapat diklik untuk membuka **Deep Dive Modal**.
- **Deep Dive Modal:** Menampilkan hingga 10 bukti nyata (ulasan asli) dari pelanggan untuk setiap kategori masalah.

### 3. Performance Tab
- **Top Problematic Products:** Identifikasi SKU yang paling banyak dikomplain.
- **Category Health Scores:** Menilai performa kategori produk (misal: "Makanan Beku" vs "Minuman").

### 4. Review Explorer
Fitur pencarian ulasan secara real-time dengan penandaan warna (Merah: Negatif, Hijau: Positif, Abu: Netral).

### 5. Sentiment Tester
Halaman interaktif untuk mencoba kemampuan model AI dalam mengklasifikasikan kalimat ulasan baru.

---

## State Management
Menggunakan `useState` untuk mengelola tab aktif dan state modal. Sinkronisasi tab antar komponen memungkinkan user berpindah dari rekomendasi bisnis langsung ke detail komplain yang relevan.
