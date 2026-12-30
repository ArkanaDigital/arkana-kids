# Tilawah Yasser Al-Dosari

## Mendengarkan dan menyimpan

Di [halaman Tilawah](https://kids.arkana.app/#/tilawah), kartu Tanda atau Jurnal, pilih **Dengarkan** di dekat ayat. Tekan **Hentikan** untuk berhenti. Tekan lagi untuk memutar dari awal. Bacaan tidak diputar otomatis dan tetap pada kecepatan rekaman, termasuk saat Mode guru pelan dipilih. Di halaman Tilawah atau **Jurnal Matematika → Untuk pendamping**, pilih **Simpan offline** untuk menyimpan seluruh bacaan sekali. Unduhan satu episode atau satu kegiatan hanya menyimpan bacaannya sendiri.

Paket berisi 83 rentang pada 48 surah, sejumlah 33.834.435 byte. Ada 106 ayat rujukan. Dua puluh lima ayat pengiring melengkapi rangkaian yang didengar. Contohnya rujukan Al-Furqan 45 memakai bacaan 44–46. Layar menampilkan rujukan kegiatan dan rentang lengkap bacaan secara terpisah. Al-Ikhlas diputar satu surah dari rekaman aslinya. Basmalah pada tab Doa memakai Al-Fatihah 1 dan tidak ditambahkan otomatis pada klip lain.

## Asal dan dasar penggunaan

- Diperiksa 30 Desember 2026. [Halaman qari](https://mp3quran.org/eng/yasser) dan [katalog rekaman](https://api.mp3quran.net/v4/recitations/89) mengidentifikasi Yasser Al-Dosari, murattal Hafs dari Asim. API v4 katalog 116, qari 88, rekaman 89, kode `yasser-dosari/r1`. Nomor katalog API v3 dan Quran.com berbeda.
- [Ketentuan MP3Quran pada bagian Copyrights](https://mp3quran.org/eng/privacy) mengizinkan pengembang menyalin materi situs dan menggunakan tautan. Ketentuan yang sama mencakup mp3quran.org. [Halaman kontak bahasa Arab](https://mp3quran.org/ar/contact-us) turut menyebut penggunaan komersial. [API pengembang](https://mp3quran.org/eng/api) menyediakan berkas dan penanda waktu ayat serta kata.
- Pengemasan ini memakai izin umum penerbit situs untuk menyalin materi. Tidak ada surat izin terpisah dari qari atau jaminan atas klaim pihak ketiga. Halaman tersebut tidak merinci setiap media penyimpanan atau semua bentuk pengolahan. Simpan atribusi dan tinjau ulang dasar penggunaan jika sumber, ketentuan atau cara pemanfaatan berubah. Tidak ada audio yang disalin dari Quran.com.
- Setiap MP3 adalah satu rentang byte berurutan dari berkas sumber. Tidak ada penyambungan kata, pengubahan nada, percepatan, enkode ulang, TTS atau kloning. Klip yang sama digunakan bersama lintas pelajaran. Keterangan di aplikasi dan paket telaah tetap menandai pemeriksaan dengar manusia yang belum dilakukan.

## Menelusuri berkas

[Inventaris](tilawah.json) menyimpan URL sumber, sidik SHA-256 surah dan klip, awal dan akhir dalam milidetik, rentang ayat, jumlah penanda kata, posisi byte serta panjang. Untuk setiap nomor surah `N` gunakan [metadata surah](https://api.mp3quran.net/v4/recitations/89/surahs/112), [waktu ayat](https://api.mp3quran.net/v4/recitations/89/surahs/112/ayah-timings) dan [waktu kata](https://api.mp3quran.net/v4/recitations/89/surahs/112/word-timings) dengan angka 112 diganti nomor surah. Alamat server11 di inventaris kini dialihkan ke `cdn.mp3quran.net`, jadi unduh dengan `curl -L`. Nama berkas lokal untuk contoh tersebut ialah `112.info`, `112.json`, `112.words` dan `112.mp3`. Untuk surah 1 gunakan `001.info`, `001.json`, `1.words` dan `001.mp3`.

Untuk memeriksa salinan, jalankan `python3 audio/cek_tilawah.py FOLDER` pada arsip berkas asli. Pemeriksaan mencocokkan seluruh byte dan memastikan semua penanda kata ayat terkait berada di dalam rentang, tanpa penanda kata dari ayat lain. Waktu API dibulatkan ke milidetik. Pada tahap pemilihan, ayat yang bersambung atau memiliki sela kurang dari 120 milidetik di batas klip diikutkan secara utuh. Batas byte diambil pada bingkai MP3 dalam jeda menggunakan waktu paket dari FFprobe. Periksa awal dan akhir huruf, sambungan, waqaf, mad serta konteks bersama penelaah sebelum memberi status disetujui.

## Pengujian

- `node --test tests/tilawah.test.mjs` memeriksa 83 sidik, cakupan 131 ayat, pemakaian ulang dan kedua jenis paket.
- `node qa/tilawah.mjs` menguji putar, henti, ulang, pergantian fokus, putus stik sintetis, penolakan audio yang tertukar, unduhan terputus dan dekode 83 berkas tanpa jaringan.
- Setelah perubahan, bangun ulang paket dengan `npm run build:offline` dan naikkan versi cache. Rekaman yang telah disetujui perlu telaah baru jika sidik, teks atau cakupannya berubah. Bacaan hadis dan terjemahan Indonesia menunggu persetujuan naskah serta pembaca.
