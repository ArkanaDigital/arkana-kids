# Lab Kila

Empat belas percobaan 3D, dua untuk tiap jenjang, kode `X0–X6` dan `Y0–Y6`. Anak memencet tombol, menggeser tuas dan memindahkan bendanya, lalu langsung melihat akibatnya. Dibuka dari peta IPA atau dari Peta Kila. Game akhir kelas tetap hanya mensyaratkan empat percobaan.

| Jenjang | Lab | Yang dikendalikan anak | Yang terjadi |
| --- | --- | --- | --- |
| TK B | X0 Apung atau Tenggelam | Benda, bentuk plastisin, tangki kapal selam | Terapung, tenggelam, menyelam dan naik |
| TK B | Y0 Siang dan Malam | Bumi diputar dengan jari | Rumah robot mendapat siang, senja dan malam |
| 1 | X1 Mesin Cuaca | Panas Matahari, awan, suhu | Menguap, mengembun, hujan, pelangi |
| 1 | Y1 Lampu Warna | Tiga lampu dan jarak boneka | Warna bercampur, bayangan membesar |
| 2 | X2 Es, Air, Uap | Kompor, es, tutup panci | Mencair, mendidih, mengembun, membeku |
| 2 | Y2 Roket Balon | Jumlah pompaan dan muatan | Balon meluncur, jaraknya tercatat |
| 3 | X3 Derek Magnet | Arus, lilitan, lengan derek | Paku terangkat lalu dijatuhkan |
| 3 | Y3 Gunung Api | Tekanan, jenis magma, waktu | Letusan, aliran lava, tanah menjadi subur |
| 4 | X4 Pembangkit Listrik | Pintu air, angin, cahaya | Turbin berputar, kota menyala |
| 4 | Y4 Petir Mini | Muatan awan, penangkal petir | Petir menyambar, guntur menyusul |
| 5 | X5 Tata Surya | Laju waktu, gravitasi, letak planet | Planet beredar, atau lepas dalam garis lurus |
| 5 | Y5 Gerhana | Letak dan kemiringan jalan Bulan | Gerhana Matahari, gerhana Bulan, atau meleset |
| 6 | X6 Jantung Pompa | Pompa dan kegiatan tubuh | Darah beredar, katup membuka dan menutup |
| 6 | Y6 Gunung Busa | Takaran soda kue dan cuka | Gas mengisi balon dan memadamkan lilin |

## Cara bermain

1. **Tebak dulu.** Sebagian misi dibuka dengan satu pertanyaan dan dua pilihan. Tebakan yang meleset tidak dinilai salah; Kila hanya mengajak mencoba.
2. **Kerjakan.** Tiga misi per lab, atau empat di Es, Air, Uap, dengan tombol, tuas, dan satu benda atau lebih yang bisa digeser dengan tangan. Lampu petunjuk memperagakan gerak jarinya.
3. **Lihat dari dekat.** Semua benda bertanda bisa diketuk kapan saja. Kamera mendekat dan Tera menjelaskan. Tombol **Lebih dalam** membuka kaca pembesar berisi animasi yang tidak terlihat mata, misalnya butiran air, pusat Matahari, atau sel darah.
4. **Main bebas.** Setelah semua misi selesai, lab tetap terbuka untuk dicoba-coba.

Kegiatan yang ditinggalkan dilanjutkan dari misi terakhir. Benda yang sudah dilihat juga diingat.

## Penyederhanaan

- **Tata Surya.** Urutan, kemiringan sumbu, arah putaran dan perbandingan lama setahun mengikuti [lembar data planet NASA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). Ukuran dan jaraknya dirapatkan supaya muat di layar, dan catatan pendamping menyebutkannya. Isi Matahari sekitar 1,3 juta Bumi dan suhu pusatnya 15 juta derajat menurut [NASA](https://science.nasa.gov/sun/facts/).
- **Gerhana.** Bayangan dihitung dari letak ketiga benda. Kemiringan jalan Bulan sekitar lima derajat, di layar diperbesar sampai kira-kira 35 derajat supaya terlihat.
- **Siang dan Malam.** Sumbu Bumi dibuat tegak lurus cahaya, jadi musim tidak dibahas. Rumah robotnya sangat diperbesar.
- **Petir.** Tiga detik untuk satu kilometer berasal dari [layanan cuaca Amerika](https://www.weather.gov/safety/lightning-science-thunder), lima detik untuk satu mil.
- **Gunung Api** dan **Jantung Pompa** memakai irisan dan waktu yang disederhanakan. Catatan pendamping menjelaskannya.

Isi sains dan pilihan ayatnya masih menunggu telaah guru dan ustaz.

## Keamanan

Percobaan rumahan di catatan pendamping memakai bahan dapur. Air panas, api dan lilin hanya dikerjakan orang dewasa. Melihat Matahari tanpa kacamata gerhana, bermain di dekat stopkontak, dan menutup rapat botol soda kue disebut sebagai larangan.

## Berkas

| Berkas | Isi |
| --- | --- |
| [coba.mjs](../web/jalur/coba.mjs) | Rangka: misi, panel tombol, kamera dekat, tanda benda, simpan dan lanjut |
| [coba-naskah.mjs](../web/jalur/coba-naskah.mjs) | Semua kalimat misi dan benda |
| [coba/](../web/jalur/coba/) | Satu panggung per lab |
| [coba/lensa.mjs](../web/jalur/coba/lensa.mjs) | Kaca pembesar |
| [coba/alat.mjs](../web/jalur/coba/alat.mjs) | Asap, cairan, gelembung, aliran, cahaya, meja |
| [coba/planet.mjs](../web/jalur/coba/planet.mjs) | Matahari, planet, Bulan, bintang dan bayangannya |

Satu lab mengekspor `panggung` (tempat dan kamera) dan `bangun(P)` yang mengembalikan `{kendali,benda,misi,tiap}`. Setiap misi punya `cek()` dan `langkah()`; yang kedua dipakai petunjuk jari sekaligus uji browser.

Peta daratan pada Bumi, `web/assets/bumi-darat.webp`, digambar dari data [Natural Earth](https://www.naturalearthdata.com/) yang berada di domain publik, lewat paket [world-atlas](https://github.com/topojson/world-atlas) berlisensi ISC. Permukaan planet lainnya dihitung di perangkat.

## Uji

```sh
node --test tests/coba.test.mjs
npm run test:coba                      # semua lab, 390 × 844
LAYAR=844x390 node qa/coba.mjs X5 Y5   # layar rebah, dua lab
LURING=1 node qa/coba.mjs X0           # simpan paket, lalu putus jaringan
POTRET=/tmp/lab node qa/coba.mjs Y3    # simpan gambar tiap misi, benda dan kacanya
```
