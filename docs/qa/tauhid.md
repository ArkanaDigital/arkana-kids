# Telaah naskah dan audio

**30 Desember 2026.** [Pedoman Tauhid](../tauhid.md) memuat dalil, indeks riwayat, redaksi dan batas penggunaan. Bukti teknis di bawah belum mencakup penilaian ahli agama, bahasa, pengajaran atau pemeriksaan dengar manusia.

## Meninjau satu entri

1. Buka `test-results/telaah.html` di peramban. Berkas hasil sudah memuat font, teks dan audio. Salinan dapat dibuka tanpa server atau jaringan. Tautan eksternal memerlukan internet. Tautan tambahan **MP3 di repo** memakai letak berkas asal di komputer pengembang.
2. Pilih kelompok dan kode. Baca catatan kuning, pengamatan dan renungan. Bandingkan nomor surah, ayat utama, ayat pengiring, nama Allah dan konteks dengan sumber. Pada kelompok Hadis, cocokkan nomor kitab, bab, perawi, derajat dan penggunaan dengan riwayat lengkap di tautan sumber.
3. Putar masing-masing klip. Periksa apakah awal dan akhir utuh, jeda memadai, bacaan cocok dengan teks dan penutur sesuai peran. Untuk tilawah, periksa juga waqaf dan sambungan. Bila perlu, putar surah asal dan bandingkan dengan batas milidetik pada kartu.
4. Nilai tiap aspek. Gunakan **Perlu revisi** bila ada masalah dan **Tunda** bila perlu konfirmasi. Entri dinyatakan **Cocok** hanya bila seluruh aspeknya cocok. Status ini sebatas hasil pemeriksaan bahan yang tersedia. Matan hadis, terjemahan, rekaman artinya dan persetujuan terbit tidak termasuk.
5. Klik **Ekspor hasil** sebelum menutup halaman. JSON menyimpan tanggal, kode entri, sidik versi dan pilihan per aspek. Tidak ada isian identitas, data anak, rekaman atau teks bebas. Simpan penjelasan revisi dan bukti persetujuan secara terpisah di luar Git dengan merujuk kode dan versi entri.
6. Pilih **Impor hasil** untuk melanjutkan sesi. Impor menggantikan pilihan saat ini sesudah konfirmasi. Sidik versi mencakup materi, sumber, petunjuk, batas dan isi klip. Perubahan pada entri menyebabkan hasil lama untuk entri tersebut dilewati. Tidak ada unggahan, penyimpanan otomatis, atau perubahan langsung pada aplikasi.

## Membuat paket lokal

Dari akar repo, gunakan Node.js dan [XML Uthmani 1.1 dari Tanzil](https://tanzil.net/pub/download/index.php?marks=true&sajdah=true&tatweel=true&quranType=uthmani&outType=xml&agree=true) dengan ketentuan dalam [pedoman](../tauhid.md#sumber-dan-cara-pemeriksaan). Simpan XML di luar Git. Ganti lokasi berkas pada perintah berikut.

```sh
node qa/telaah.mjs /lokasi/tanzil.xml
node --test tests/tanda*.test.mjs tests/kisah.test.mjs tests/bengkel.test.mjs
node qa/telaah-browser.mjs
node qa/bengkel.mjs
node qa/bengkel-offline.mjs
```

Tanpa argumen XML, generator tetap membuat paket dengan penanda belum dicocokkan. Bila XML berubah, generator menolak sumber sampai versi baru diperiksa. Uji peramban memakai Playwright dengan Chromium atau Chrome melalui `CHROMIUM_PATH`. Template `qa/telaah.html` memerlukan generator. Hasil `test-results/telaah.html` sekitar 46 MB, di luar paket aplikasi dan Git.

## Hasil pemeriksaan teknis

- Ada 153 entri. Kelompok Matematika mencakup 42 episode dan 9 Main bebas. Dua entri berikutnya memuat basmalah dan ayat tentang perjalanan. Jalur lain mencakup 7 game Tauhid, 14 kisah, 7 game Ibadah & Akidah, 7 Bengkel Kila, 28 IPA, 14 Bahasa, 3 akhir kelas, 7 Ruang & Bentuk dan 7 IPA lanjutan. Game Tauhid dan kisah memuat rekaman pesan serta pertanyaan di halaman Tanda. Naskah lengkapnya dibaca di [dokumen tersendiri](../kisah-tauhid.md). Enam entri terakhir memuat [indeks hadis](../tauhid.md#rujukan-hadis).
- Pada 51 Tanda lama, 64 ayat pokok diperiksa bersama rujukan 14 nama Allah di 15 kartu. Total lintas pelajaran dan doa mencapai 112 ayat rujukan. Seluruh 138 ayat termasuk pengiring cocok persis dengan XML.
- Pemetaan 153 rekaman lama diperiksa. Sebanyak 102 narasi aktif masih berpasangan dengan teks, peran dan ID lama. Hanya metadata 51 klip arti yang ditarik yang disertakan. Bersama 63 klip jalur, 42 klip Tauhid dan 83 potongan [tilawah MP3Quran](https://mp3quran.org/eng/yasser), tersedia 290 rekaman unik.
- Di Chrome luring, pengujian mencakup pembukaan daftar, RTL dan batas ayat, pergantian sampel narasi ke tilawah, penghentian saat berganti entri, filter, ekspor, impor, penolakan versi berubah dan lebar layar 375 serta 1180 piksel. Pengujian aplikasi mencakup T0–T6, pemulihan, profil lama, mode polos, pembukaan sumber E01 dan Doa, serta T0 luring.
- Penelaah perlu menilai kembali setiap catatan dalam `qa/telaah-catatan.mjs`. Tes hanya memeriksa bahan dan perilaku aplikasi. Pemeriksaan langsung atas konteks agama, makna, izin tiap penggunaan serta kecocokan suara tetap diperlukan.
