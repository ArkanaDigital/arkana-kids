# Jejak Angka · kontrak data edisi JA1

Paket ini menyertai buku cetak. Jalur di bawah mengikuti folder Data-PWA dalam ZIP. Di repo Arkana Kids, gunakan folder web/ untuk aplikasi, server/ untuk pemeriksaan jawaban dan content/ untuk indeks dan pengujian. PWA menyimpan progres lokal tanpa login.

## Cara memakai

1. Muat `aplikasi/buku.json` sebagai objek `buku`. Gunakan `levels` untuk urutan jenjang dan bab. Ambil lembar dari `worksheets` memakai ID pada daftar setiap bab.
2. Teruskan hasil pemindaian QR atau ketikan manual ke fungsi `cariLembar` di `aplikasi/kode.mjs`. Tangani nilai `null` dengan menawarkan input ulang. Fungsi mengabaikan spasi awal dan akhir serta menerima huruf kecil.
3. Simpan progres berdasarkan ID lembar atau ID butir. PWA mencatat lembar yang sedang dikerjakan dan lembar dengan semua jawaban benar. Dua bintang pada buku cetak diisi sendiri sebagai refleksi anak.
4. Simpan `server/kunci.json` di sisi server. Jangan masukkan ke bundle anak atau cache publik. Kunci disusun menurut ID lembar lalu ID butir. File `indeks.csv` disediakan untuk editor. Jalankan `node uji.mjs` dari folder ini untuk menguji konsistensi semua ID, pemetaan halaman, kunci, serta input yang tidak dikenal.

Contoh pemanggilan

```js
import { cariLembar } from './aplikasi/kode.mjs'
const lembar = cariLembar(buku, 'JA1-S2-03-04')
console.log(lembar.title, lembar.page, lembar.questions)
```

ID `JA1-S2-03-04` berarti edisi 1, kelas 2, bab 3, lembar 4. TK B menggunakan `TK`. Kelas SD menggunakan `S1` hingga `S6`. Dua digit tambahan di ujung ID butir menandai nomor soal dalam satu lembar. Pertahankan seluruh ID setelah buku terbit. Jika pertanyaan berubah secara substantif, terbitkan edisi baru agar QR lama tetap cocok.

## Isian dan kunci

Setiap lembar memuat judul, perintah, petunjuk, nomor halaman buku utuh dan nomor halaman kunci. Gunakan properti `kind` untuk memilih tampilan. Setiap indeks di bawah mengikuti urutan cetak. Nilai tampil dapat berupa bilangan atau string. Pertahankan tanda titik pada ribuan, koma desimal, titik pada jam, garis miring pada pecahan, satuan serta simbol mata uang. Hindari konversi semua teks menjadi angka secara otomatis. Jawaban numerik yang senilai dapat diterima bila instruksi tidak menentukan bentuk tertentu.

| Model | Data dan jawaban |
| --- | --- |
| calc | Hitung expression. Jika layout bernilai column_arithmetic, tampilkan bersusun rata kanan per digit. |
| gap | Tempatkan isian tunggal di antara prefix dan suffix. |
| compare | Bandingkan left dan right. Isian berupa <, > atau =. Untuk fraction_bars, tampilkan dua pita sama panjang sesuai pecahan. |
| choice | Tampilkan text dan options menurut urutan. Nilai kunci A, B, atau C. |
| order | Urutkan values sesuai instruksi. Kunci berupa array sesuai urutan. |
| judge | Bandingkan expression dengan proposal. Kunci valid berupa boolean dan correct memberi nilai yang benar. Jika salah, minta perbaikan. |
| story | Tampilkan text. Kunci berisi hasil yang diharapkan, sering disertai satuan. Sediakan ruang coret dan tinjauan pendamping. |
| chain, bridge | Mulai dari start lalu terapkan operations secara berurutan. Array hasil tidak mengulang angka awal. Pada bridge, berhenti di 10. |
| trail | Data seperti chain. Gunakan columns dan susun arah baris secara berselang-seling. Indeks checkpoints dimulai dari 1 untuk hasil panah pertama. Tampilkan angka bantuan yang tersedia. Kunci mencakup pos bantuan. |
| table | headers milik lembar. cells menyimpan kolom yang diketahui. Anak mengisi kolom terakhir. Pada count_shaded, arsir sebanyak cells[1] dari cells[0] petak. |
| match | Pasangkan expression dengan satu dari options tingkat lembar yang sudah diacak. Kunci menyimpan nilai pasangannya. |
| pattern | Lanjutkan values dengan dua bilangan. Kunci berurutan. |
| blocks | Tambahkan balok atau coret sesuai change terhadap start. Kunci berupa jumlah akhir. |
| pick | Pilih bilangan lebih besar dari left dan right. |
| sign | Hubungkan nodes dengan satu operasi dari setiap pasangan options. Kunci berupa array operasi bertanda. |
| count | Tampilkan blocks balok, lima per baris. Pilih nilai di options. Kunci berupa angka. |
| dots | Isi petak 2 × 5 dengan start titik. Tambah atau coret sesuai change. Jawaban berupa jumlah akhir. |
| fill | Lengkapi filled sampai capacity. Kunci menunjukkan jumlah titik yang ditambahkan. |
| gold | Hitung bags × units_per_bag + loose lalu ikuti operations. Array kunci mencakup hasil awal dan kedua langkah. |
| fork | Terapkan upper dan lower dari start yang sama. Kunci menyimpan kedua jejak dan selected untuk jalur yang mencapai target. |
| draw | Anak mengisi target lingkaran pada grid. Nilai berdasarkan jumlah, bukan posisi. |

Ilustrasi untuk edisi ini hanya memakai benda mati, bentuk geometri, dan bentang alam. Hindari manusia, hewan, wajah, serta personifikasi benda dalam versi digital.
