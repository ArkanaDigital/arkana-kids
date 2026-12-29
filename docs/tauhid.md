# Tauhid di dalam permainan

Panduan untuk siapa pun yang menulis atau mengubah isi keislaman di “Kila dan Tujuh Cahaya”. Isinya ada di
`web/petualangan/tanda.mjs` dan dijaga `tests/tanda.test.mjs`. Aturan cerita ada di [petualangan.md](petualangan.md).

> **Belum diperiksa ahli agama.** Teks ayat sudah dicocokkan dengan sumbernya, tetapi pilihan ayat, renungan,
> dan Asmaul Husna disusun oleh AI. Sebelum terbit, minta ustaz, ustazah, atau guru agama sekolah membaca
> semuanya. Mulai dari bagian [Yang perlu dilihat ahli](#yang-perlu-dilihat-ahli).

## Yang eksplisit dan yang terasa

| Eksplisit: didengar dan dilihat anak | Terasa: tidak diterangkan kepada anak |
|---|---|
| Bismillah, alhamdulillah, salam, insya Allah, masya Allah, subhanallah | Satu matahari, jadi semua bayangan searah. Bulan dan planet beredar di jalurnya |
| Satu tanda per episode: amati, renungan, pertanyaan, ayat | Cahaya Kila adalah titipan, dan titipan dipakai untuk menolong |
| Doa naik kendaraan sebelum kapal atau kereta berangkat | Timbangan jujur, pinjaman kembali, air tidak terbuang |
| Satu Asmaul Husna, hanya bila maknanya pas | Yang paling akhir pulang tetap ditunggu |

Kedua lapis dijelaskan terbuka kepada orang tua dan guru lewat `pendamping`, jadi halaman itu harus tampil di
aplikasi. Jangan pernah menambahkan pesan tersembunyi atau tulisan yang dikilatkan.

## Menulis satu tanda

1. `amati`: satu kalimat tentang hal biasa yang benar-benar tampak saat itu.
2. `renungan`: satu atau dua kalimat, dari matematika episode ke ciptaan, lalu ke Allah. Pakai arti lugas
   ayatnya. Jangan menafsirkan, dan jangan memakai ayat sebagai bukti teori ilmiah.
3. `tanya`: satu pertanyaan terbuka tanpa jawaban benar atau salah.
4. `ayat`: pilih yang arti lugasnya cocok dengan matematikanya, lalu salin menurut cara di bawah.
5. `asma`: hanya bila artinya ada di terjemahan Kemenag dan pas dengan isinya. Kalau ragu, `null`.

Satu kalimat paling banyak 12 kata untuk TK, kelas 1, dan main bebas, 16 untuk kelas 2–3, 22 untuk kelas 4–6.
Lihat letak langkah `tanda` di naskahnya. Tulis hanya yang sudah terjadi di titik itu, dan jangan menyebut jawaban
bila masih ada percobaan sesudahnya (E25, E26, E28).

## Pagar

- Tidak ada yang menggambarkan atau melambangkan Allah, malaikat, nabi, atau sahabat. Karena itu jangan
  menyandingkan nama An-Nur dengan lampu, atau nama yang berarti Maha Tinggi dengan ketinggian.
- Bintang menunjukkan arah, bukan nasib. Hasil datang dari usaha, ukuran yang tepat, dan pertolongan Allah.
- Tidak ada hadis, fatwa, ancaman, atau kalimat yang membuat anak merasa bersalah. Ayat sajdah dihindari.
- Suara komputer hanya membacakan terjemahan, tidak pernah teks Arab.
- **“Kami” punya dua arti.** Di ayat, “Kami” berarti Allah. Di surat penutup cerita, “Kami” berarti teman-teman di
  Kota Balok. Naskah E42 harus menyebut penulis suratnya dengan jelas.

## Yang harus tampak di layar

`amati` hanya jujur kalau bendanya terlihat dari tempat tandanya. Arahkan kamera lewat `titik.<tempat>.tanda`
([petualangan-3d.md](petualangan-3d.md)). Kalau dunianya tidak bisa menampilkannya, ubah kalimatnya. Yang tidak
disebut di sini sudah tampak dari percobaannya sendiri.

- **Bulan:** E04, E07 dan E18 (mengitari planet), E23 (sisi terang dan gelap), E27 (dua bulan berbeda laju di celah
  kubah).
- **Langit lain:** planet bersisi terang dan gelap di E02, tepi langit yang masih terang di E03, cincin planet di E08,
  banyak bintang di E06, E13, E19, dan E39 (susunannya tidak berubah).
- **Cahaya:** bayangan di E01, E09, E10, dan E22 (bergeser saat jam berjalan), cermin yang membelokkan sinar di E05,
  semua peron kena matahari di E17, rak menyala di sepanjang rel di E19, serbuk kaca berkilau di E20, lembah terang di
  E30, jejak cahaya di laut di E37, suar terlihat dari ruang mesin di E40.
- **Air:** hujan ke beberapa saluran di E31, genangan di tepi rel di E34, tiga saluran rata dilihat dari menara di
  E36, ombak di mulut teluk di E42.
- **Darat dan awan:** pita di celah dilihat dari menara di E12, rumput berumpun di E16, kristal safir di E24, awan di
  bawah kaki di E25, E26, dan E29, lumut dan rumput di tepi kolam di E33.
- **Huruf Arab:** 44 dari 53 teks Arab di sini memakai tanda mushaf yang tidak dimuat banyak fon bawaan, dan huruf yang
  membawa tandanya bisa **ikut hilang**: ر pada وَالْفَجْرِۙ, ن pada اَنْۢبَتَتْ. Karena itu aplikasi membawa fon Naskh sendiri
  (`web/assets/naskh.woff2`, lisensi di `OFL.txt`), juga saat luring. Sudah dilihat di Chromium. Periksa lagi di Android,
  iPhone, dan Windows sebelum terbit.
- **Tanda petik:** terjemahan 112:1, 31:16, dan 43:13–14 sudah membawa petiknya sendiri, jadi kartu sebaiknya tidak
  menambah petik lagi.

## Sumber dan pemeriksaan

- **Sumber utama:** [Qur’an Kemenag](https://quran.kemenag.go.id/) dari Lajnah Pentashihan Mushaf Al-Qur’an (LPMQ),
  dibaca 29 Desember 2026 oleh skrip yang membuka halaman publiknya satu per satu di peramban. Yang disalin adalah data
  yang dimuat halaman itu, lalu dibandingkan dengan teks yang tampil. Permintaan langsung ke API situs ditolak (403).
- **Edisi:** situs tidak menuliskannya. Redaksinya lebih baru daripada edisi Kemenag di api.quran.com (24:35 dulu
  “(kepada) langit dan bumi”, sekarang “(pada) langit dan bumi”). Kemungkinan besar ini edisi penyempurnaan 2019,
  tetapi belum dipastikan ke LPMQ.
- **equran.id:** Arab dan terjemahan sama persis di 64 dari 64 ayat. Situs ini juga memakai teks Kemenag, jadi ini
  membuktikan salinannya benar, bukan adanya terjemahan kedua.
- **api.quran.com:** huruf Arab sama di 62 dari 64 ayat. Dua sisanya, 30:46 dan 59:22, hanya berbeda ejaan satu alif.
  Harakatnya juga sama, kecuali cara menulis tanda di 1:1, 13:4, dan 73:20. Terjemahan di sana edisi lama: 3 ayat sama
  kata demi kata, sisanya berbeda redaksi tetapi sejalan maknanya.
- **Yang dilepas:** tanda ۞, tanda ruku‘, nomor catatan kaki, dan akhiran “(i).” pada tulisan Latin bismillah.
  **Yang ditambahkan:** nomor akhir ayat bila lebih dari satu ayat, dan “…” bila hanya sebagian yang tampil. Kurung
  penerjemah tidak diubah. Petik di 112:1 dan 31:16 tidak tertutup karena kutipannya berlanjut ke ayat berikutnya.
- **Hak cipta:** situs mencantumkan “All Rights Reserved - LPMQ”. Pastikan izin pemakaiannya sebelum terbit, dan
  pertimbangkan meminta pentashihan LPMQ.

**Mengganti ayat.** Salin Arab dan terjemahannya dari situs Kemenag tanpa mengetik ulang, lalu bandingkan dengan
equran.id. Potong hanya di batas kalimat atau anak kalimat, dan jangan sampai maknanya berubah. Jalankan
`node --test tests/tanda.test.mjs`. Sidik baru yang disebut tes hanya boleh dipakai sesudah teksnya benar-benar
dicocokkan. Terakhir, perbarui tabel di bawah.

## Yang perlu dilihat ahli

- **E28 (73:20):** ayat tentang salat malam dipakai untuk mengenalkan pecahan.
- **E30 (17:36):** “diminta pertanggungjawabannya” disampaikan kepada anak sebagai “titipan Allah”.
- **kastel (50:6):** aslinya pertanyaan untuk orang yang mengingkari, di sini menjadi ajakan mengamati langit.
- **E24 (15:19) dan E29 (71:19–20):** “menghamparkan bumi”. Siapkan jawaban kalau anak bertanya tentang bentuk bumi.
- **E35 (23:18):** ayatnya ditutup dengan kuasa Allah melenyapkan air. Renungan hanya membahas bagian awalnya.
- **E36 (25:67):** kata “memuji” diambil dari rangkaian 25:63–67, bukan dari ayat itu sendiri.
- **E41 (103:1–3):** hubungannya dengan debit dan jarak longgar, hanya lewat waktu dan kesabaran.
- **E42 (43:13–14):** tanda muncul di dermaga, sesudah surat dibaca dan semua sudah pulang. Pastikan “kembali kepada
  Allah” tidak menakutkan bagi anak yang sedang kehilangan seseorang.
- **Asmaul Husna** yang tidak ada di ayat yang tampil: E09, E11, E13, E15, E24, E33, E39, dan angkasa.

## Tabel ayat

Semua halaman dibaca di quran.kemenag.go.id pada 29 Desember 2026. “Sama” berarti sama persis dengan yang tampil di
permainan, sesudah hal di kolom catatan dilepas.

| Kunci | Ayat dan halaman resminya | Surah | Tampil | equran.id, Arab dan terjemah | api.quran.com, huruf Arab | Catatan |
|---|---|---|---|---|---|---|
| E01 | [112:1](https://quran.kemenag.go.id/quran/per-ayat/surah/112?from=1&to=1) | Al-Ikhlas | utuh | sama | sama | – |
| E02 | [51:49](https://quran.kemenag.go.id/quran/per-ayat/surah/51?from=49&to=49) | Az-Zariyat | utuh | sama | sama | – |
| E03 | [57:6](https://quran.kemenag.go.id/quran/per-ayat/surah/57?from=6&to=6) | Al-Hadid | utuh | sama | sama | – |
| E04 | [9:36](https://quran.kemenag.go.id/quran/per-ayat/surah/9?from=36&to=36) | At-Taubah | bagian awal | sama | sama | nomor catatan kaki 326 dilepas |
| E05 | [24:35](https://quran.kemenag.go.id/quran/per-ayat/surah/24?from=35&to=35) | An-Nur | bagian awal | sama | sama | tanda ۞ dilepas |
| E06 | [16:18](https://quran.kemenag.go.id/quran/per-ayat/surah/16?from=18&to=18) | An-Nahl | utuh | sama | sama | – |
| E07 | [36:40](https://quran.kemenag.go.id/quran/per-ayat/surah/36?from=40&to=40) | Yasin | utuh | sama | sama | – |
| E08 | [99:7](https://quran.kemenag.go.id/quran/per-ayat/surah/99?from=7&to=7) | Az-Zalzalah | utuh | sama | sama | – |
| E09 | [6:59](https://quran.kemenag.go.id/quran/per-ayat/surah/6?from=59&to=59) | Al-An‘am | bagian tengah | sama | sama | – |
| E10 | [89:1–4](https://quran.kemenag.go.id/quran/per-ayat/surah/89?from=1&to=4) | Al-Fajr | utuh | sama | sama | nomor catatan kaki 754 dilepas |
| E11 | [6:160](https://quran.kemenag.go.id/quran/per-ayat/surah/6?from=160&to=160) | Al-An‘am | bagian awal | sama | sama | – |
| E12 | [17:35](https://quran.kemenag.go.id/quran/per-ayat/surah/17?from=35&to=35) | Al-Isra' | utuh | sama | sama | – |
| E13 | [15:16](https://quran.kemenag.go.id/quran/per-ayat/surah/15?from=16&to=16) | Al-Hijr | utuh | sama | sama | – |
| E14 | [5:2](https://quran.kemenag.go.id/quran/per-ayat/surah/5?from=2&to=2) | Al-Ma'idah | bagian tengah | sama | sama | – |
| E15 | [15:21](https://quran.kemenag.go.id/quran/per-ayat/surah/15?from=21&to=21) | Al-Hijr | utuh | sama | sama | nomor catatan kaki 395 dilepas |
| E16 | [2:261](https://quran.kemenag.go.id/quran/per-ayat/surah/2?from=261&to=261) | Al-Baqarah | utuh | sama | sama | – |
| E17 | [16:90](https://quran.kemenag.go.id/quran/per-ayat/surah/16?from=90&to=90) | An-Nahl | bagian awal | sama | sama | tanda ۞ dilepas |
| E18 | [10:5](https://quran.kemenag.go.id/quran/per-ayat/surah/10?from=5&to=5) | Yunus | bagian awal | sama | sama | nomor catatan kaki 343, 344 dilepas |
| E19 | [97:3](https://quran.kemenag.go.id/quran/per-ayat/surah/97?from=3&to=3) | Al-Qadr | utuh | sama | sama | – |
| E20 | [31:16](https://quran.kemenag.go.id/quran/per-ayat/surah/31?from=16&to=16) | Luqman | utuh | sama | sama | nomor catatan kaki 599 dilepas |
| E21 | [67:3](https://quran.kemenag.go.id/quran/per-ayat/surah/67?from=3&to=3) | Al-Mulk | utuh | sama | sama | – |
| E22 | [25:45](https://quran.kemenag.go.id/quran/per-ayat/surah/25?from=45&to=45) | Al-Furqan | utuh | sama | sama | – |
| E23 | [36:39](https://quran.kemenag.go.id/quran/per-ayat/surah/36?from=39&to=39) | Yasin | utuh | sama | sama | nomor catatan kaki 641 dilepas |
| E24 | [15:19](https://quran.kemenag.go.id/quran/per-ayat/surah/15?from=19&to=19) | Al-Hijr | utuh | sama | sama | – |
| E25 | [13:2](https://quran.kemenag.go.id/quran/per-ayat/surah/13?from=2&to=2) | Ar-Ra‘d | bagian awal | sama | sama | – |
| E26 | [24:43](https://quran.kemenag.go.id/quran/per-ayat/surah/24?from=43&to=43) | An-Nur | bagian awal | sama | sama | – |
| E27 | [21:33](https://quran.kemenag.go.id/quran/per-ayat/surah/21?from=33&to=33) | Al-Anbiya' | utuh | sama | sama | – |
| E28 | [73:20](https://quran.kemenag.go.id/quran/per-ayat/surah/73?from=20&to=20) | Al-Muzzammil | bagian awal | sama | sama | tanda ۞ dilepas |
| E29 | [71:19–20](https://quran.kemenag.go.id/quran/per-ayat/surah/71?from=19&to=20) | Nuh | utuh | sama | sama | tanda ruku‘ dilepas |
| E30 | [17:36](https://quran.kemenag.go.id/quran/per-ayat/surah/17?from=36&to=36) | Al-Isra' | utuh | sama | sama | – |
| E31 | [13:17](https://quran.kemenag.go.id/quran/per-ayat/surah/13?from=17&to=17) | Ar-Ra‘d | bagian awal | sama | sama | – |
| E32 | [55:5](https://quran.kemenag.go.id/quran/per-ayat/surah/55?from=5&to=5) | Ar-Rahman | utuh | sama | sama | – |
| E33 | [13:4](https://quran.kemenag.go.id/quran/per-ayat/surah/13?from=4&to=4) | Ar-Ra‘d | bagian awal | sama | sama | – |
| E34 | [54:49](https://quran.kemenag.go.id/quran/per-ayat/surah/54?from=49&to=49) | Al-Qamar | utuh | sama | sama | – |
| E35 | [23:18](https://quran.kemenag.go.id/quran/per-ayat/surah/23?from=18&to=18) | Al-Mu'minun | utuh | sama | sama | – |
| E36 | [25:67](https://quran.kemenag.go.id/quran/per-ayat/surah/25?from=67&to=67) | Al-Furqan | utuh | sama | sama | – |
| E37 | [57:3](https://quran.kemenag.go.id/quran/per-ayat/surah/57?from=3&to=3) | Al-Hadid | utuh | sama | sama | nomor catatan kaki 709 dilepas |
| E38 | [30:46](https://quran.kemenag.go.id/quran/per-ayat/surah/30?from=46&to=46) | Ar-Rum | utuh | sama | ejaan satu alif berbeda | nomor catatan kaki 592 dilepas |
| E39 | [6:97](https://quran.kemenag.go.id/quran/per-ayat/surah/6?from=97&to=97) | Al-An‘am | utuh | sama | sama | – |
| E40 | [51:19](https://quran.kemenag.go.id/quran/per-ayat/surah/51?from=19&to=19) | Az-Zariyat | utuh | sama | sama | – |
| E41 | [103:1–3](https://quran.kemenag.go.id/quran/per-ayat/surah/103?from=1&to=3) | Al-‘Asr | utuh | sama | sama | tanda ruku‘ dilepas |
| E42 | [43:13–14](https://quran.kemenag.go.id/quran/per-ayat/surah/43?from=13&to=14) | Az-Zukhruf | bagian akhir ayat 13, lalu ayat 14 utuh | sama | sama | – |
| laut | [16:16](https://quran.kemenag.go.id/quran/per-ayat/surah/16?from=16&to=16) | An-Nahl | utuh | sama | sama | – |
| angkasa | [25:2](https://quran.kemenag.go.id/quran/per-ayat/surah/25?from=2&to=2) | Al-Furqan | bagian akhir | sama | sama | – |
| pasar | [26:181–182](https://quran.kemenag.go.id/quran/per-ayat/surah/26?from=181&to=182) | Asy-Syu‘ara' | utuh | sama | sama | tanda ۞ dilepas |
| kereta | [80:24–27](https://quran.kemenag.go.id/quran/per-ayat/surah/80?from=24&to=27) | ‘Abasa | utuh, kalimat berlanjut ke ayat 28 | sama | sama | – |
| ingatan | [36:36](https://quran.kemenag.go.id/quran/per-ayat/surah/36?from=36&to=36) | Yasin | utuh | sama | sama | – |
| kastel | [50:6](https://quran.kemenag.go.id/quran/per-ayat/surah/50?from=6&to=6) | Qaf | utuh | sama | sama | – |
| timbang | [55:7–9](https://quran.kemenag.go.id/quran/per-ayat/surah/55?from=7&to=9) | Ar-Rahman | utuh | sama | sama | – |
| pola | [24:44](https://quran.kemenag.go.id/quran/per-ayat/surah/24?from=44&to=44) | An-Nur | utuh | sama | sama | – |
| pulau | [59:22](https://quran.kemenag.go.id/quran/per-ayat/surah/59?from=22&to=22) | Al-Hasyr | utuh | sama | ejaan satu alif berbeda | – |
| bismillah | [1:1](https://quran.kemenag.go.id/quran/per-ayat/surah/1?from=1&to=1) | Al-Fatihah | utuh | sama | sama | – |
| doa.safar | [43:13–14](https://quran.kemenag.go.id/quran/per-ayat/surah/43?from=13&to=14) | Az-Zukhruf | sama dengan E42 | sama | sama | tanpa nomor akhir ayat |

## Asmaul Husna

Ejaan Latinnya mengikuti cara situs Kemenag menulis nama surah.

| Nama | Arti | Dipakai di | Bukti di terjemahan Kemenag |
|---|---|---|---|
| Al-Ahad | Yang Maha Esa | E01 | 112:1 |
| Ar-Rahim | Maha Penyayang | E06 | 16:18 |
| Al-‘Alim | Maha Mengetahui | E09 | 57:6 |
| Asy-Syakur | Maha Mensyukuri | E11 | 35:30 |
| Al-Khaliq | Maha Pencipta | E13, angkasa | 59:24 |
| Ar-Razzaq | Maha Pemberi Rezeki | E15 | 51:58 |
| Al-Wasi‘ | Maha Luas | E16 | 2:261 |
| Al-Khabir | Maha Teliti | E20 | 31:16 |
| Ar-Rahman | Maha Pengasih | E21 | 67:3 |
| Al-Musawwir | Yang Membentuk rupa | E24 | 59:24 |
| Al-Latif | Maha Lembut | E33 | 22:63 |
| Al-Qadir | Maha Kuasa | E35 | 23:18 |
| Al-Awwal | Maha Awal | E37 | 57:3 |
| Al-Hadi | Pemberi petunjuk | E39 | 25:31 |
