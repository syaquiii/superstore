# SmartReview Analytics - API Documentation

## Base URL
`http://localhost:8000`

## Endpoints

### 1. Dashboard Stats
**Endpoint:** `GET /api/sentiment/stats`
**Description:** Mengambil ringkasan statistik untuk dashboard (Total Reviews, Sentimen Positif%, Total Complaints, Sentiment Trend).

---

### 2. Complaint Clusters
**Endpoint:** `GET /api/sentiment/clusters`
**Description:** Mengambil hasil klastering ulasan negatif.
**Response Format:**
```json
[
  {
    "cluster_id": 0,
    "cluster_name": "Kualitas & Kesegaran Produk",
    "count": 250,
    "top_keywords": ["busuk", "bau", "jelek"],
    "sample_reviews": ["...", "..."]
  },
  ...
]
```

---

### 3. Word Frequency
**Endpoint:** `GET /api/sentiment/words`
**Description:** Mengambil kata yang paling sering muncul dalam ulasan negatif untuk visualisasi Word Cloud / Frequency.

---

### 4. Product Performance
**Endpoint:** `GET /api/sentiment/products`
**Description:** Mengambil daftar produk dengan jumlah komplain tertinggi. Digunakan untuk identifikasi SKU bermasalah.

---

### 5. Category Health
**Endpoint:** `GET /api/sentiment/categories`
**Description:** Mengambil skor "Kesehatan" per kategori produk berdasarkan rasio sentimen positif.

---

### 6. Review Explorer
**Endpoint:** `GET /api/sentiment/reviews`
**Description:** Mengambil daftar ulasan mentah dengan filter pencarian dan label sentimen.

---

### 7. Sentiment Tester
**Endpoint:** `POST /api/sentiment/predict`
**Payload:** `{"text": "Barang bagus tapi pengiriman lama"}`
**Description:** Endpoint simulasi untuk mengetes model secara real-time.
