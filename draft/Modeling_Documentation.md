# SmartReview Analytics - Modeling Documentation

## Overview
Sistem ini menggunakan dua layer Machine Learning untuk memberikan wawasan bisnis:
1.  **Sentiment Analysis:** Klasifikasi ulasan ke dalam 3 kategori (*Positive, Neutral, Negative*).
2.  **Complaint Clustering:** Pengelompokan ulasan negatif ke dalam 5 kategori masalah bisnis utama menggunakan K-Means.

## A. Sentiment Analysis (Layer 1)

### Strategi Data Balancing (Update v2.0)
Untuk mengatasi masalah *Imbalanced Dataset* (Data Positif 63rb vs Negatif 800), kami menerapkan teknik **Hybrid Balancing**:
- **Undersampling Positive:** Mengambil hanya 3.000 sampel ulasan positif secara acak untuk mengurangi bias.
- **Oversampling Minority:** Menduplikasi data negatif dan netral sebanyak 5x.
- **Result:** Dataset latih akhir yang jauh lebih seimbang (~11.000 data) dengan proporsi yang mendukung sensitivitas terhadap komplain.

### Model Architecture
- **Vectorization:** TF-IDF dengan N-Grams (1,2) untuk menangkap konteks seperti "tidak bagus" atau "kurang puas".
- **Algorithm:** Logistic Regression dengan `class_weight='balanced'`.

### Performance Metrics
- **Overall Accuracy:** 93%
- **Negative Precision:** 0.93
- **Negative Recall:** 0.96 (Sangat baik dalam menangkap ulasan buruk)
- **Negative F1-Score:** 0.94

---

## B. Complaint Clustering (Layer 2)

### Intelligent Scoring System
Alih-alih menggunakan penamaan statis, sistem ini menggunakan **Dynamic Scoring Mapper** yang memindai *Keywords* dan *Sample Reviews* untuk memetakan klaster ke kategori bisnis nyata:
1.  **Kualitas & Kesegaran Produk:** Menangkap kata kunci seperti *busuk, bau, basi, jelek, hancur*.
2.  **Barang Rusak/Pecah:** Menangkap kata kunci seperti *pecah, bocor, remuk, penyok*.
3.  **Ketidaksesuaian Pesanan:** Menangkap kata kunci seperti *salah, kurang, gambar, deskripsi*.
4.  **Masalah Logistik:** Menangkap kata kunci seperti *lama, kurir, pengiriman, instan*.
5.  **Layanan Seller:** Menangkap kata kunci seperti *admin, respon, chat, sombong*.

### Preprocessing Improvements
- **Custom Stopwords:** Menghilangkan noise seperti "saya", "toko", "admin", "sudah" untuk memastikan topik klaster murni pada inti masalah.
- **K-Means Clustering:** Menggunakan 5 klaster optimal untuk membagi masalah operasional.

---

## Deployment
Model disimpan dalam format `.pkl` di direktori `backend/models/` dan dimuat secara otomatis oleh FastAPI saat startup.
