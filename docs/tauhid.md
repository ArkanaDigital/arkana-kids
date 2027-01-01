# Tauhid dan Tanda di Arkana Kids

**Versi 1 · 30 Desember 2026.** Rujukan Al-Qur’an dan enam riwayat sahih di bawah telah dicatat. Penelaahan
ahli agama untuk pemilihan dalil, renungan, nama Allah dan bahasa anak masih diperlukan. Kecocokan model IPA
juga membutuhkan telaah guru sains. Tidak ada persetujuan ahli yang disimpulkan dari hasil tes perangkat lunak.

## Game dan kisah

Jalur [Mengenal Allah](https://kids.arkana.app/#/tauhid) punya satu tema untuk tiap jenjang. Setiap tema berisi satu game, satu kisah nabi, satu kisah sahabat dan satu game [Ibadah & Akidah](ibadah.md). Pemahamannya mengikuti Al-Qur’an dan Sunnah dengan pemahaman para salaf: nama dan sifat Allah ditetapkan seperti dalam nas, tanpa mengubah maknanya, menolaknya, menanyakan hakikatnya atau menyerupakannya dengan makhluk.

| Jenjang | Tema | Game | Kisah nabi | Kisah sahabat |
|---|---|---|---|---|
| PAUD/TK | Semua nikmat dari Allah | A0 menanam dan menunggu hujan | N0 Nabi Nuh dan bahtera | H0 adab makan bersama Rasulullah ﷺ |
| 1 | Allah yang menciptakan | A1 siapa yang membuat dan siapa yang menciptakan | N1 Nabi Ibrahim, bintang, bulan dan matahari | H1 Bilal dan “Ahad” |
| 2 | Bersyukur kepada Allah | A2 menghitung nikmat, syukur hati, ucapan dan perbuatan | N2 Hajar, Ismail dan zamzam | H2 Utsman dan sumur Rumah |
| 3 | Berdoa hanya kepada Allah | A3 doa, minta bantuan biasa dan jimat | N3 Nabi Yunus dalam gelap | H3 Ibnu Abbas kecil di belakang Rasulullah ﷺ |
| 4 | Mengenal nama dan sifat Allah | A4 nama Allah dan tidak menyerupakan-Nya | N4 Nabi Musa dan laut | H4 Khaulah, suara yang paling pelan |
| 5 | Ikhlas karena Allah | A5 berbuat baik tanpa pujian | N5 Nabi Yusuf memaafkan | H5 tamu Anshar dan lampu yang dipadamkan |
| 6 | Bertawakal kepada Allah | A6 mengikat, berusaha lalu bertawakal | N6 hijrah dan Gua Tsur | H6 Salman mencari kebenaran |

- [tauhid-naskah.mjs](../web/jalur/tauhid-naskah.mjs) berisi seluruh naskah, satu baris satu langkah. Keterangan tandanya ada di kepala berkas. [kisah-langkah.mjs](../web/jalur/kisah-langkah.mjs) menguraikannya, [kisah.mjs](../web/jalur/kisah.mjs) memutarnya.
- Anak menggeser, mengetuk, menyiram, memilah, menyusun dan memilih jawaban. Tombol **Bantu** mengerjakan satu langkah bila anak kesulitan. Tidak ada nilai atau batas waktu.
- Guru hanya bercerita. Nabi dan sahabat tidak digambarkan, tidak disuarakan oleh tokoh dan tidak diwakili benda. Yang tampak hanya tempat dan benda, misalnya kapal, sumur, tongkat dan sandal. Patung dalam cerita berupa tiang batu tanpa wajah. Robot mainan hanya ada di game Ibadah & Akidah (I0–I6) sebagai peraga gerakan, tidak pernah di kisah nabi dan sahabat. Malaikat tidak digambar dan tidak diberi suara.
- [Naskah telaah](kisah-tauhid.md) memuat semua kalimat, jawaban, ayat dan riwayat untuk dibaca ustaz. Setelah naskah berubah, jalankan `node src/kisah.mjs`.
- Semua kalimat sudah direkam. [Catatan audio](../audio/README.md#rekaman-tauhid) menjelaskan sumbernya dan cara menangani kalimat yang berubah setelah telaah.

## Pendampingan

Anak dapat langsung memilih kelas. Meja Kila menyajikan kegiatan dengan benda biasa. Anak dapat mencoba lagi,
membatalkan tindakan atau membuka petunjuk. Pengamatan, penjelasan dan pertanyaan ada pada kartu yang terpisah
dari alat permainan. Anak tidak perlu menjawab atau mengucapkan apa pun. Hanya kemajuan pekerjaan yang dicatat.
Peta dan jurnal Tauhid memakai A0–A6, N0–N6, H0–H6 dan I0–I6. Jurnal IPA memakai S0–S6 beserta cabangnya, F4–F6 dan
Bengkel Kila (T0–T6), kegiatan Meja Kila yang dulu berada di jalur Tauhid. Catatan lama anak tetap terbaca. Koleksi Matematika
tetap memakai nama dan kunci penyimpanan lama.

### Bengkel Kila di peta IPA

| Kegiatan | Yang dilakukan anak | Lanjutan bersama pendamping |
|---|---|---|
| T0 | Menuang dua takaran air dan memulihkan tumpahan | Mencontohkan syukur setelah minum |
| T1 | Melengkapi rangkaian lentera dan roda jam mekanis | Membicarakan Allah sebagai Pencipta dan batas kegunaan alat |
| T2 | Memisahkan bekal tersegel dari wadah kosong | Menyiapkan bekal dan belajar adab makan |
| T3 | Memeriksa tanggal peta, arah jarum dan tanda pantul | Membedakan berdoa kepada Allah dengan meminta bantuan biasa |
| T4 | Mencocokkan arsip dan mengakui data yang belum diketahui | Menelusuri nama Allah dari nas dan bertanya kepada guru |
| T5 | Memperbaiki aliran dan memeriksa dua laporan | Menjaga niat sendiri tanpa menghakimi niat orang lain |
| T6 | Memeriksa jalur dan menitipkan atau mengantar peti | Berusaha dan bertawakal saat rencana berubah |

## Pedoman naskah

- Gunakan Al-Qur’an dan Sunnah sahih. Setiap ayat wajib memiliki surah, nomor dan teks utuh.
  Setiap hadis perlu kitab, bab, nomor, perawi, derajat dan penanda edisi yang dapat diperiksa.
  Tahan matan dan terjemahan sampai redaksi, konteks, hak pakai serta suara ditelaah.
- Tampilkan nas di halaman baca yang tenang dan hormati arah kanan ke kiri. Pisahkan penjelasan sendiri,
  cerita dan terjemahan makna. Hindari ayat sajdah di dalam permainan. Pengamatan IPA dinilai dari bukti.
  Hindari penggunaan ayat sebagai pembuktian teori. Jangan menebak nama atau sifat Allah dari ciptaan.
- Satu Tanda memuat pengamatan, pengingat dan satu pertanyaan terbuka. Gunakan kalimat pendek.
  Tanda Matematika dibatasi 12 kata per kalimat untuk TK, kelas 1 dan Main bebas, 16 kata untuk kelas 2–3,
  22 kata untuk kelas 4–6. Pastikan pengamatan sesuai tahap misi, terutama E25, E26 dan E28.
- Kila adalah lentera, Tera kompas dan Lipat kapal. Pertahankan bentuk benda dan mode polos.
  Alat, pengukur, kotak, grafik, panah dan tumbuhan boleh digunakan. Jangan tampilkan manusia, hewan,
  siluet atau figur makhluk bernyawa, termasuk hiasan dan pantulan. Kecualinya robot yang jelas mainan, berwajah lampu sederhana
  yang hilang pada mode polos. Robot tidak mewakili nabi, sahabat atau malaikat. Untuk biologi gunakan laporan atau bagan abstrak.
- Jangan menggambarkan atau memerankan Allah, nabi, sahabat, malaikat atau perkara gaib.
  Jangan jadikan alat, warna, ikon, cahaya, bunyi atau tokoh sebagai perlambang Allah atau sifat-Nya.
  Tidak ada kemampuan gaib, jimat, skor keimanan, pengakuan pribadi, atau doa sebagai tombol kekuatan.
  Semua tujuan pembelajaran terbuka bagi pendamping.

## Sumber dan cara pemeriksaan

[Unduhan Tanzil Project](https://tanzil.net/download/) menyediakan teks Arab [Uthmani versi 1.1](https://tanzil.net/).
Berkas yang dipakai ialah [XML dengan tanda baca, tanda sajdah dan tatweel](https://tanzil.net/pub/download/index.php?marks=true&sajdah=true&tatweel=true&quranType=uthmani&outType=xml&agree=true).
SHA-256 berkas sumber saat diunduh adalah `8c5aeae20363a98f6963720d29fce040ca8b56a8e75f8b564c257fce7f6d0417`.
Menurut [ketentuan Tanzil](https://tanzil.net/docs/Text_License), pertahankan teks apa adanya, nama sumber,
tautan dan pemberitahuan hak cipta di `web/petualangan/tanda-ayat.mjs`. Untuk pembaruan ambil nilai
`aya/@text` berdasarkan `sura/@index` dan `aya/@index`, satu paragraf per ayat. Jangan menyunting huruf atau harakat.
Atribut basmalah pembuka surah tidak digabungkan dengan ayat pertama. Gunakan 1:1 untuk basmalah tersendiri.

Lima puluh satu Tanda lama memakai 64 ayat utama yang berbeda. Sesudah menambahkan basmalah dan ayat
tentang perjalanan jumlahnya 65. Bila rujukan nama Allah, IPA dan Tauhid ikut dihitung ada 112 ayat unik.
Sebanyak 26 ayat pengiring ikut ditampilkan agar pembaca dapat mengikuti rekaman tanpa memutus bacaan.
Seluruh 138 teks Arab cocok persis dengan XML di atas. Teks tersedia luring. Seluruh terjemahan lama
beserta 51 rekaman artinya ditarik. Game Tauhid dan kisah menampilkan terjemahan Kementerian Agama RI dari
[QuranEnc.com](https://quranenc.com/id/browse/indonesian_affairs), tanpa diubah selain nomor catatan kaki yang tidak ditampilkan.
Untuk pengamatan dan renungan, 102 klip dengan pasangan teks lama yang sama tetap dipetakan.
`audio/voices.json` menandai klip yang ditarik dalam `withdrawn` agar asal dan durasi rekaman tetap dapat dilacak.
Cocokkan suara per klip secara manual sebelum mencatat persetujuan.

**Rekaman nas.** Paket memuat 89 potongan dari 48 surah [Yasser Al-Dosari di MP3Quran](https://mp3quran.org/eng/yasser).
[Ketentuan MP3Quran](https://mp3quran.org/eng/privacy) mengizinkan pengembang menyalin materi situs.
[Halaman kontak MP3Quran](https://mp3quran.org/ar/contact-us) juga mencantumkan penggunaan komersial.
[Catatan rekaman](../audio/tilawah.md) dan [daftar sumber](../audio/tilawah.json) memuat rincian pengolahan dan batas klip.
Pendamping juga dapat membuka [Yasser Ad Dussary di Quran.com](https://quran.com/reciters/174) saat daring.
Semua batas awal, akhir, waqaf dan kecocokan bacaan masih memerlukan pemeriksaan dengar oleh manusia.
Pertahankan nada dan tempo asli, tanpa TTS atau tiruan suara. Untuk hadis,
periksa dahulu matan lengkap, harakat dan pembaca fusha bersama penelaah Arab. Gunakan Guru Lunetta untuk
terjemahan Indonesia yang telah ditelaah. Beri jeda hening antarbahasa. Simpan bukti izin pribadi di luar Git.

**Setiap revisi.** Buat [paket telaah lokal](qa/tauhid.md) untuk memeriksa naskah dan memutar rekaman per entri.
Catat penanda naskah, sumber, bahasa, pengisi suara, batas klip, hak pakai, tanggal telaah
dan hasil perbaikan. Bila ada perubahan isi atau suara, buka kembali pemeriksaan terkait. Jalankan
`node --test tests/tanda*.test.mjs tests/kisah.test.mjs tests/bengkel.test.mjs tests/suara.test.mjs tests/voice-map.test.mjs`,
`node qa/voice-flow.mjs --real-map`, `node qa/bengkel.mjs` dan `node qa/bengkel-offline.mjs`. Cocokkan kembali nas terhadap XML sebelum
memperbarui sidik di tes, buat ulang paket luring dan naikkan versi cache.

## Rujukan hadis

Tabel ini untuk IPA dan Bengkel Kila. Riwayat pada game Tauhid dan kisah tercantum per kegiatan di
[naskah telaah](kisah-tauhid.md). Nomor mengikuti indeks Sunnah.com. Tautan digunakan untuk memeriksa sumber.
Belum ada matan, terjemahan atau rekaman hadis yang disetujui penelaah.

| Rujukan sahih | Kitab | Bab | Urutan dalam kitab | Perawi | Dipakai di |
|---|---|---|---|---|---|
| [Al-Bukhari 1](https://sunnah.com/bukhari:1) | 1 | 1 | 1 | Umar bin Al-Khattab | T5 |
| [Al-Bukhari 2856](https://sunnah.com/bukhari:2856) | 56 | 46 | 72 | Muadz bin Jabal | T1, T3 |
| [Al-Bukhari 5376](https://sunnah.com/bukhari:5376) | 70 | 2 | 4 | Umar bin Abi Salamah | T2 |
| [Al-Bukhari 6410](https://sunnah.com/bukhari:6410) | 80 | 68 | 105 | Abu Hurairah | T4 |
| [Muslim 2664](https://sunnah.com/muslim:2664) | 46 | 8 | 52 | Abu Hurairah | T6, F4, F6 |
| [Muslim 2734a](https://sunnah.com/muslim:2734a) | 48 | 24 | 123 | Anas bin Malik | T0, T2 |

Periksa seluruh dialog [Al-Bukhari 2856](https://sunnah.com/bukhari:2856) meski judul bab membahas
penamaan tunggangan. Pertahankan huruf a pada [Muslim 2734a](https://sunnah.com/muslim:2734a) agar variannya tepat.

## Panggung 3D

Tujuh kegiatan Bengkel Kila, T0 sampai T6, memakai [meja 3D yang sama dengan IPA](ipa.md#panggung-3d). [alat-bengkel.mjs](../web/jalur/alat-bengkel.mjs) menampilkan benda yang bisa digeser dengan jari. Isinya hanya benda sehari-hari seperti kendi, lentera dan stoples. Tidak ada penggambaran Allah, malaikat, nabi, manusia atau hewan. Naskah, dalil dan status telaah tidak berubah.

## Audit Matematika

Untuk pengamatan E16 dan E33, kristal kecil dan batu hijau menjadi penanda lokasi rumpun dan lumut.
Kartu menerangkan batas model. Peta dan dunia 3D menggunakan gugus kristal pada letak pohon lama.
Potongan kertas menunjukkan arah angin. Permainan ingatan dan pola memakai pensil di posisi pohon lama.
Slot pohon di atlas lama tetap dicadangkan agar urutan gambar tidak berubah. Uji `tests/arena.test.mjs`
memastikan slot itu tidak muncul di papan. Aset latar prarender dan lembar cetak perlu audit visual tersendiri.

Seluruh baris berstatus **menunggu telaah ahli**. Kolom suara mencantumkan dua rekaman narasi dalam urutan
putar, diikuti nama rekaman arti yang ditarik. Semua berasal dari `web/assets/voices/` dengan akhiran `.mp3`.
Redaksi pengamatan, renungan dan pertanyaan per ID tersedia di `web/petualangan/tanda.mjs`. Semua ayat utuh.
Tidak ada redaksi terjemahan Indonesia pengganti yang disetujui.

| Kunci | Ayat | Judul | Narasi 1 dan 2 | Ditarik |
|---|---|---|---|---|
| E01 | [112:1](https://tanzil.net/#112:1) | Allah Maha Esa | E01-tanda-1, E01-tanda-2 | E01-tanda-3 |
| E02 | [51:49](https://tanzil.net/#51:49) | Semua Punya Pasangan | E02-tanda-1, E02-tanda-2 | E02-tanda-3 |
| E03 | [57:6](https://tanzil.net/#57:6) | Siang Berganti Malam | E03-tanda-1, E03-tanda-2 | E03-tanda-3 |
| E04 | [9:36](https://tanzil.net/#9:36) | Dua Belas Bulan | E04-tanda-1, E04-tanda-2 | E04-tanda-3 |
| E05 | [24:35](https://tanzil.net/#24:35) | Allah Pemberi Cahaya | E05-tanda-1, E05-tanda-2 | E05-tanda-3 |
| E06 | [16:18](https://tanzil.net/#16:18) | Nikmat Tak Terhitung | E06-tanda-1, E06-tanda-2 | E06-tanda-3 |
| E07 | [36:40](https://tanzil.net/#36:40) | Jalur Masing-Masing | E07-tanda-1, E07-tanda-2 | E07-tanda-3 |
| E08 | [99:7](https://tanzil.net/#99:7) | Kebaikan Sekecil Apa Pun | E08-tanda-1, E08-tanda-2 | E08-tanda-3 |
| E09 | [6:59](https://tanzil.net/#6:59) | Allah Tahu Setiap Daun | E09-tanda-1, E09-tanda-2 | E09-tanda-3 |
| E10 | [89:1–4](https://tanzil.net/#89:1) | Genap dan Ganjil | E10-tanda-1, E10-tanda-2 | E10-tanda-3 |
| E11 | [6:160](https://tanzil.net/#6:160) | Satu Jadi Sepuluh | E11-tanda-1, E11-tanda-2 | E11-tanda-3 |
| E12 | [17:35](https://tanzil.net/#17:35) | Ukuran yang Jujur | E12-tanda-1, E12-tanda-2 | E12-tanda-3 |
| E13 | [15:16](https://tanzil.net/#15:16) | Gugusan Bintang | E13-tanda-1, E13-tanda-2 | E13-tanda-3 |
| E14 | [5:2](https://tanzil.net/#5:2) | Ringan Karena Bersama | E14-tanda-1, E14-tanda-2 | E14-tanda-3 |
| E15 | [15:21](https://tanzil.net/#15:21) | Dengan Ukuran Tertentu | E15-tanda-1, E15-tanda-2 | E15-tanda-3 |
| E16 | [2:261](https://tanzil.net/#2:261) | Satu Biji, Tujuh Tangkai | E16-tanda-1, E16-tanda-2 | E16-tanda-3 |
| E17 | [16:90](https://tanzil.net/#16:90) | Adil untuk Semua | E17-tanda-1, E17-tanda-2 | E17-tanda-3 |
| E18 | [10:5](https://tanzil.net/#10:5) | Matahari, Bulan, dan Waktu | E18-tanda-1, E18-tanda-2 | E18-tanda-3 |
| E19 | [97:3](https://tanzil.net/#97:3) | Lebih dari Seribu Bulan | E19-tanda-1, E19-tanda-2 | E19-tanda-3 |
| E20 | [31:16](https://tanzil.net/#31:16) | Sekecil Biji Sawi | E20-tanda-1, E20-tanda-2 | E20-tanda-3 |
| E21 | [67:3](https://tanzil.net/#67:3) | Langit yang Seimbang | E21-tanda-1, E21-tanda-2 | E21-tanda-3 |
| E22 | [25:45](https://tanzil.net/#25:45) | Bayangan yang Bergeser | E22-tanda-1, E22-tanda-2 | E22-tanda-3 |
| E23 | [36:39](https://tanzil.net/#36:39) | Bulan Separuh, Bulan Penuh | E23-tanda-1, E23-tanda-2 | E23-tanda-3 |
| E24 | [15:19](https://tanzil.net/#15:19) | Tumbuh Menurut Ukuran | E24-tanda-1, E24-tanda-2 | E24-tanda-3 |
| E25 | [13:2](https://tanzil.net/#13:2) | Langit Tanpa Tiang | E25-tanda-1, E25-tanda-2 | E25-tanda-3 |
| E26 | [24:43](https://tanzil.net/#24:43) | Awan, Lalu Hujan | E26-tanda-1, E26-tanda-2 | E26-tanda-3 |
| E27 | [21:33](https://tanzil.net/#21:33) | Garis Edar | E27-tanda-1, E27-tanda-2 | E27-tanda-3 |
| E28 | [73:20](https://tanzil.net/#73:20) | Ukuran Malam dan Siang | E28-tanda-1, E28-tanda-2 | E28-tanda-3 |
| E29 | [71:19–20](https://tanzil.net/#71:19) | Bumi yang Terhampar | E29-tanda-1, E29-tanda-2 | E29-tanda-3 |
| E30 | [17:36](https://tanzil.net/#17:36) | Periksa Dulu, Baru Percaya | E30-tanda-1, E30-tanda-2 | E30-tanda-3 |
| E31 | [13:17](https://tanzil.net/#13:17) | Mengalir Sesuai Ukurannya | E31-tanda-1, E31-tanda-2 | E31-tanda-3 |
| E32 | [55:5](https://tanzil.net/#55:5) | Beredar dengan Perhitungan | E32-tanda-1, E32-tanda-2 | E32-tanda-3 |
| E33 | [13:4](https://tanzil.net/#13:4) | Disiram Air yang Sama | E33-tanda-1, E33-tanda-2 | E33-tanda-3 |
| E34 | [54:49](https://tanzil.net/#54:49) | Semua Ada Ukurannya | E34-tanda-1, E34-tanda-2 | E34-tanda-3 |
| E35 | [23:18](https://tanzil.net/#23:18) | Air yang Menetap | E35-tanda-1, E35-tanda-2 | E35-tanda-3 |
| E36 | [25:67](https://tanzil.net/#25:67) | Bertemu di Tengah | E36-tanda-1, E36-tanda-2 | E36-tanda-3 |
| E37 | [57:3](https://tanzil.net/#57:3) | Yang Maha Awal | E37-tanda-1, E37-tanda-2 | E37-tanda-3 |
| E38 | [30:46](https://tanzil.net/#30:46) | Sebagian dari Rahmat-Nya | E38-tanda-1, E38-tanda-2 | E38-tanda-3 |
| E39 | [6:97](https://tanzil.net/#6:97) | Bintang Penunjuk Arah | E39-tanda-1, E39-tanda-2 | E39-tanda-3 |
| E40 | [51:19](https://tanzil.net/#51:19) | Ada Hak Orang Lain | E40-tanda-1, E40-tanda-2 | E40-tanda-3 |
| E41 | [103:1–3](https://tanzil.net/#103:1) | Demi Masa | E41-tanda-1, E41-tanda-2 | E41-tanda-3 |
| E42 | [43:13–14](https://tanzil.net/#43:13) | Kita Akan Kembali | E42-tanda-1, E42-tanda-2 | E42-tanda-3 |
| laut | [16:16](https://tanzil.net/#16:16) | Petunjuk dari Bintang | vo-480, vo-481 | vo-482 |
| angkasa | [25:2](https://tanzil.net/#25:2) | Ukuran yang Tepat | vo-483, vo-484 | vo-485 |
| pasar | [26:181–182](https://tanzil.net/#26:181) | Takaran yang Jujur | vo-486, vo-487 | vo-488 |
| kereta | [80:24–27](https://tanzil.net/#80:24) | Dari Hujan Menjadi Makanan | vo-489, vo-490 | vo-491 |
| ingatan | [36:36](https://tanzil.net/#36:36) | Pasangan yang Tersembunyi | vo-492, vo-493 | vo-494 |
| kastel | [50:6](https://tanzil.net/#50:6) | Langit yang Dibangun Allah | vo-495, vo-496 | vo-497 |
| timbang | [55:7–9](https://tanzil.net/#55:7) | Timbangan yang Adil | vo-498, vo-499 | vo-500 |
| pola | [24:44](https://tanzil.net/#24:44) | Malam dan Siang Bergantian | vo-501, vo-502 | vo-503 |
| pulau | [59:22](https://tanzil.net/#59:22) | Yang Tampak dan Tersembunyi | vo-504, vo-505 | vo-506 |
| bismillah | [1:1](https://tanzil.net/#1:1) | Pembuka | — | — |
| doa.safar | [43:13–14](https://tanzil.net/#43:13) | Perjalanan | — | — |

### Nama yang perlu ditelaah

Lima belas kartu memuat 14 nama. Periksa khususnya bentuk kata dan konteks dalil, termasuk Al-Hadi, bersama ahli agama.

| Nama | Rujukan pemeriksaan | Kartu |
|---|---|---|
| Al-Ahad | [112:1](https://tanzil.net/#112:1) | E01 |
| Ar-Rahim | [16:18](https://tanzil.net/#16:18) | E06 |
| Al-‘Alim | [57:6](https://tanzil.net/#57:6) | E09 |
| Asy-Syakur | [35:30](https://tanzil.net/#35:30) | E11 |
| Al-Khaliq | [59:24](https://tanzil.net/#59:24) | E13, angkasa |
| Ar-Razzaq | [51:58](https://tanzil.net/#51:58) | E15 |
| Al-Wasi‘ | [2:261](https://tanzil.net/#2:261) | E16 |
| Al-Khabir | [31:16](https://tanzil.net/#31:16) | E20 |
| Ar-Rahman | [67:3](https://tanzil.net/#67:3) | E21 |
| Al-Musawwir | [59:24](https://tanzil.net/#59:24) | E24 |
| Al-Latif | [22:63](https://tanzil.net/#22:63) | E33 |
| Al-Qadir | [6:65](https://tanzil.net/#6:65) | E35 |
| Al-Awwal | [57:3](https://tanzil.net/#57:3) | E37 |
| Al-Hadi | [25:31](https://tanzil.net/#25:31) | E39 |

### Catatan khusus untuk penelaah

- E22 menyebut perubahan panjang bayangan. Baca [Al-Furqan 25:46](https://quran.com/25/46) yang ikut tampil bersama ayat 45.
- E42 memakai kata “ditutup” pada renungan lama. Keterangan pendamping menjelaskan bahwa doa safar berlanjut sesudah bagian dua ayat tersebut dalam [Muslim 1342](https://sunnah.com/muslim:1342). Periksa kembali rumusan dan narasinya.
- Tinjau kesesuaian E28 dengan konteks salat malam di 73:20, E30 dengan tanggung jawab dalam 17:36 dan kastel dengan pertanyaan dalam 50:6.
- E24 dan E29 memerlukan bahasa yang tepat saat anak menanyakan bentuk bumi. Periksa konteks penuh E35, hubungan E36 dengan 25:63–67, E41 dengan waktu dan kesabaran, serta penutup E42.
- Periksa pengamatan tentang kehidupan di E16 dan E33 bersama aturan visual benda mati. Pastikan teks sesuai apa yang benar-benar terlihat di layar.

## Kaitan Tanda baru

Setiap baris masih menunggu telaah. Satu tindakan membuka Tanda hanya setelah akibat terlihat. Pertanyaan tidak diberi nilai. Tujuan, kasus baru serta kaitan Matematika tersedia di `web/jalur/tauhid-sumber.mjs`.

| ID | Rujukan | Bukti dan keputusan | Renungan |
|---|---|---|---|
| S0-F | [16:53](https://tanzil.net/#16:53) | Pindahkan lampu lalu kunci bola di koper. Kancing terkunci. Koper kini tenang. | Allah memberi kita banyak nikmat untuk belajar. |
| S0-B | [16:53](https://tanzil.net/#16:53) | Cocokkan pita meski letaknya ditukar. Kedua pita tersimpan untuk pengukuran berikutnya. | Allah memberi kita banyak nikmat untuk belajar. |
| S0-K | [16:53](https://tanzil.net/#16:53) | Tampung lagi air yang masih bisa dipakai. Meja kering dan air kembali ke gelas. | Allah memberi kita banyak nikmat untuk belajar. |
| S0-E | [16:53](https://tanzil.net/#16:53) | Pasangkan laporan saat awan datang. Laporan tersimpan sesuai waktu pengamatan. | Allah memberi kita banyak nikmat untuk belajar. |
| S1-F | [16:78](https://tanzil.net/#16:78) | Alihkan air saat letak cangkir berubah. Air masuk cangkir. Surat tetap kering. | Allah memberi kita kemampuan untuk mengamati dan belajar. |
| S1-K | [16:78](https://tanzil.net/#16:78) | Uji enam tetes dengan bahan kering berwarna baru. Surat terlindungi. Bahan lain dikembalikan ke rak. | Allah memberi kita kemampuan untuk mengamati dan belajar. |
| S1-B | [16:78](https://tanzil.net/#16:78) | Pasang kembali catatan yang tertukar. Empat catatan berurutan kembali ke koper. | Allah memberi kita kemampuan untuk mengamati dan belajar. |
| S1-E | [16:78](https://tanzil.net/#16:78) | Pilih laporan yang diperlukan sebelum berangkat. Pelindung dibawa untuk perjalanan berikut. | Allah memberi kita kemampuan untuk mengamati dan belajar. |
| S2-B | [16:53](https://tanzil.net/#16:53) | Perbaiki uji yang tidak adil lalu cocokkan kebutuhan dengan tempat. Alamat ketiga laporan kembali lengkap. | Merawat titipan adalah cara mensyukuri nikmat Allah. |
| S2-F | [16:53](https://tanzil.net/#16:53) | Uji ulang saat kedua beban berpindah. Penyangga terpasang. Atap tetap di atas baki. | Merawat titipan adalah cara mensyukuri nikmat Allah. |
| S2-K | [16:53](https://tanzil.net/#16:53) | Atur atap untuk hujan dan terang. Baki terlindung saat hujan dan mendapat cahaya sesudahnya. | Merawat titipan adalah cara mensyukuri nikmat Allah. |
| S2-E | [16:53](https://tanzil.net/#16:53) | Bagi persediaan tanpa menghabiskannya di satu baki. Dua baki mendapat bagian dari air yang tertampung. | Merawat titipan adalah cara mensyukuri nikmat Allah. |
| S3-B | [17:36](https://tanzil.net/#17:36) | Susun dua siklus dari titik awal berbeda. Panah arsip tersambung dan catatan yang kurang ditandai. | Allah memberi kita pendengaran dan penglihatan. Catatlah dengan jujur. |
| S3-K | [17:36](https://tanzil.net/#17:36) | Pilih alat untuk sampel baru yang mirip logam. Tiga bahan kembali ke wadah masing-masing. | Allah memberi kita pendengaran dan penglihatan. Catatlah dengan jujur. |
| S3-E | [17:36](https://tanzil.net/#17:36) | Tentukan apakah laporan baru bisa dibandingkan. Laporan yang belum lengkap disimpan untuk diuji ulang. | Allah memberi kita pendengaran dan penglihatan. Catatlah dengan jujur. |
| S3-F | [17:36](https://tanzil.net/#17:36) | Periksa komponen baru yang catatan jaraknya hilang. Pengganjal terlepas. Rak terbuka dan undangan ditemukan. | Allah memberi kita pendengaran dan penglihatan. Catatlah dengan jujur. |
| S4-F | [17:36](https://tanzil.net/#17:36) | Uji lagi saat jarak lampu berubah sebelum melindungi titipan. Pelat memuat lintasan cahaya dan kenaikan suhu. Segel tetap utuh. | Allah memberi kita kemampuan untuk belajar. Gunakanlah untuk menjaga amanah. |
| S4-K | [17:36](https://tanzil.net/#17:36) | Bedakan udara yang keluar dari udara yang terkurung. Massa, volume dan ruang udara tercatat tanpa membuka peti. | Allah memberi kita kemampuan untuk belajar. Gunakanlah untuk menjaga amanah. |
| S4-E | [17:36](https://tanzil.net/#17:36) | Cocokkan tanda yang kehilangan label waktu. Catatan waktu pelataran terpasang di peti. | Allah memberi kita kemampuan untuk belajar. Gunakanlah untuk menjaga amanah. |
| S4-B | [17:36](https://tanzil.net/#17:36) | Perbaiki label yang keliru di bagan pasokan. Dua fungsi berbeda terpasang pada pelat yang tepat. | Allah memberi kita kemampuan untuk belajar. Gunakanlah untuk menjaga amanah. |
| F4 | [4:58](https://tanzil.net/#4:58) | Dua penanda menyala. Kapal yang tadi menunggu sekarang sudah merapat. | Allah menciptakan cahaya. Kita bisa mensyukuri nikmat Allah dengan membantu yang lain menemukan jalan. |
| S5-K | [16:53](https://tanzil.net/#16:53) | Pisahkan garam dari air di alat simulasi. Seluruh air tercatat dan garam tertinggal di wadah asal. | Air adalah nikmat dari Allah. Kita bisa menjaganya dengan memeriksa saluran. |
| S5-F | [16:53](https://tanzil.net/#16:53) | Telusuri selisih aliran sebelum menuduh ada kebocoran. Sumbatan terangkat. Aliran hilir kembali terukur. | Air adalah nikmat dari Allah. Kita bisa menjaganya dengan memeriksa saluran. |
| S5-B | [16:53](https://tanzil.net/#16:53) | Pisahkan laporan jaringan dari laporan perkembangbiakan. Pita tersusun sesuai fungsi dan urutan kejadian. | Air adalah nikmat dari Allah. Kita bisa menjaganya dengan memeriksa saluran. |
| S5-E | [16:53](https://tanzil.net/#16:53) | Baca jam stasiun untuk mengirim jadwal air. Jadwal kebutuhan kebun masuk ke tabung hilir. | Air adalah nikmat dari Allah. Kita bisa menjaganya dengan memeriksa saluran. |
| F5 | [16:53](https://tanzil.net/#16:53) | Dua bak sudah penuh. Air juga mengalir ke hilir sepanjang empat giliran. | Air adalah nikmat dari Allah. Kita bersyukur kepada-Nya dengan menjaga air dan memperhatikan kebutuhan yang lain. |
| S6-F | [3:159](https://tanzil.net/#3:159) | Periksa laporan energi untuk pekerjaan yang sama. Tanda rem terpasang dan laporan janggal masuk antrean uji ulang. | Kita berusaha sebaik mungkin, lalu bertawakal kepada Allah. |
| S6-K | [3:159](https://tanzil.net/#3:159) | Pilih perlindungan saat udara lembap. Lapisan pelindung terpasang pada keping baja kapal. | Kita berusaha sebaik mungkin, lalu bertawakal kepada Allah. |
| S6-B | [3:159](https://tanzil.net/#3:159) | Cari penjelasan lain untuk perubahan jumlah konsumen. Berkas habitat ditandai untuk survei tambahan. | Kita berusaha sebaik mungkin, lalu bertawakal kepada Allah. |
| S6-E | [3:159](https://tanzil.net/#3:159) | Ubah jalur saat sensor tepian berubah dan tetap jemput Bak. Tepi terlindung dan cadangan untuk menjemput Bak cukup. | Kita berusaha sebaik mungkin, lalu bertawakal kepada Allah. |
| F6 | [3:159](https://tanzil.net/#3:159) | Ketiga kapal sudah bersandar. Tanda pengukur di tepi teluk masih berada dalam batas aman. | Kita berikhtiar, meminta pertolongan kepada Allah, dan bertawakal kepada-Nya. Menjaga ciptaan Allah juga bagian dari amanah kita. |
| T0 | [112:1–4](https://tanzil.net/#112:1), [16:53](https://tanzil.net/#16:53) | Kedua gelas sudah terisi. | Allah Maha Esa. Air ini nikmat dari Allah. |
| T1 | [39:62](https://tanzil.net/#39:62), [2:21](https://tanzil.net/#2:21) | Tadi kita merakit alat dari bagian yang sudah tersedia. | Allah menciptakan segala sesuatu. Hanya Allah yang kita sembah. |
| T2 | [16:53](https://tanzil.net/#16:53), [16:78](https://tanzil.net/#16:78) | Tadi kamu menjaga bekal yang masih bisa digunakan. | Kita menyebut nama Allah sebelum makan dan memuji-Nya setelah makan. |
| T3 | [1:5](https://tanzil.net/#1:5), [2:186](https://tanzil.net/#2:186), [31:13](https://tanzil.net/#31:13) | Kila membantu menerangi peta. Kompas menunjukkan arah. | Kita beribadah dan berdoa hanya kepada Allah. |
| T4 | [59:24](https://tanzil.net/#59:24), [42:11](https://tanzil.net/#42:11), [7:180](https://tanzil.net/#7:180) | Tadi ada bagian yang belum kita ketahui. | Kita mengenal nama dan sifat Allah mengikuti keterangan dalam Al-Qur’an dan Sunnah. |
| T5 | [6:162](https://tanzil.net/#6:162), [1:5](https://tanzil.net/#1:5) | Kedua pekerjaan tadi terlihat berbeda, padahal airnya sama-sama sampai. | Kita beribadah hanya kepada Allah. Mari menjaga niat agar ikhlas karena-Nya. |
| T6 | [3:159](https://tanzil.net/#3:159), [31:13](https://tanzil.net/#31:13), [1:5](https://tanzil.net/#1:5) | Kita memeriksa keadaan dan menyesuaikan langkah saat rencana berubah. | Kita berusaha, memohon pertolongan Allah dan bertawakal kepada-Nya. |
