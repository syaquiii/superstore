# 📊 Laporan Exploratory Data Analysis (EDA) & Preprocessing

**Dataset:** `tokopedia_product_reviews_2025.csv`
**Lokasi Notebook:** `ml/notebooks/01_EDA_and_Preprocessing.ipynb`
**Lokasi Data Bersih:** `data/processed/tokopedia_reviews_cleaned.csv`

---

## 1. Ringkasan Eksekusi Dataset
Proses pembersihan teks dan analisis awal telah berhasil dijalankan menggunakan skrip otomatis Python. Berikut adalah metrik kunci dari data mentah Anda:

- **Total Baris Awal:** 65.543 ulasan
- **Total Duplikat:** 0 (Dataset memiliki integritas yang sangat baik tanpa duplikasi)
- **Baris Setelah Pembersihan:** 65.333 ulasan
  *(Terdapat sekitar 210 ulasan yang setelah dibersihkan dari simbol/emoji/angka, ternyata tidak menyisakan teks apa pun, sehingga baris kosong ini dibuang secara otomatis untuk menjaga kualitas model).*

## 2. Teknik Preprocessing yang Digunakan (Best Practice)
Sesuai permintaan Anda untuk menggunakan standar *"best practice"*, proses *cleaning* dilakukan secara hati-hati agar tidak merusak struktur kalimat. 

Model Deep Learning modern seperti **IndoBERT** yang akan kita gunakan untuk analisis sentimen, bekerja paling baik jika urutan kata tetap natural (tidak di-*stemming* berlebihan), karena mereka menggunakan mekanisme *Attention* dan *Subword Tokenization*.

**Tahapan yang dieksekusi pada pipeline data:**
1. **Case Folding:** Mengubah semua teks menjadi huruf kecil (*lowercase*).
2. **Noise Removal (Regex):** 
   - Menghapus semua tautan URL (HTTP/HTTPS/WWW).
   - Menghapus sisa-sisa tag HTML (jika hasil *scraping*).
   - Menghapus seluruh karakter selain huruf alfabet (angka dan tanda baca seperti `!`, `?`, `@` dibuang karena sering menjadi *noise*).
3. **Whitespace Trimming:** Merapikan dan menghapus spasi ganda yang berlebih di antara kata.

## 3. Insight Utama dari EDA
Di dalam *Jupyter Notebook* (`01_EDA_and_Preprocessing.ipynb`) yang telah saya *generate* untuk Anda, terdapat beberapa kode visualisasi yang siap pakai. Insight penting yang dihasilkan:

1. **Analisis Panjang Kalimat (Word Count):**
   - Kolom fitur baru bernama `word_count` ditambahkan untuk menganalisis panjang setiap ulasan.
   - Analisis ini krusial untuk fase *modeling*. Dengan mengetahui panjang rata-rata dan distribusi kalimat, kita bisa menghemat *memory* GPU/CPU dengan mengatur parameter `max_len` yang tepat saat melatih model AI.

2. **Kesiapan Data:**
   - Kolom `cleaned_review` kini berisi teks murni tanpa karakter aneh. Data ini bisa langsung dikonsumsi oleh algoritma Clustering (TF-IDF/K-Means) maupun Deep Learning (PyTorch/Transformers).

## 4. Cara Melihat & Mempresentasikan Hasil
Karena Anda me-*request* format *Jupyter Notebook* agar mudah dijelaskan, saya telah membuatkan file notebook-nya lengkap beserta blok teks penjelas (*markdown*). Anda bisa mendemokannya dengan cara:

1. Buka terminal baru di Visual Studio Code.
2. Aktifkan *virtual environment*: `.\backend\venv\Scripts\activate` (di Windows PowerShell).
3. Masuk ke folder *machine learning*: `cd ml`
4. Jalankan Jupyter Lab/Notebook: `jupyter lab`
5. Buka file `notebooks/01_EDA_and_Preprocessing.ipynb`, lalu jalankan *cell* demi *cell* agar grafik distribusinya muncul untuk dipresentasikan!

---
> **Status Proyek saat ini:** Pemrosesan data teks telah selesai. Data bersih siap digunakan. Tahap selanjutnya adalah **Training Model NLP (Sentiment Analysis)**.
