# Peta Kila

Satu layar yang menunjukkan semua isi aplikasi, seperti dilihat dari helikopter: apa yang ada, mana yang sudah dimainkan, dan apa yang masih terkunci. Alamatnya `#/peta`, `#/peta/0` sampai `#/peta/6`, dan `#/peta/semua` untuk ringkasan orang tua. Tab ini menggantikan Kemajuan, dan `#/kemajuan` lama diarahkan ke `#/peta/semua`.

## Tujuh pulau

| Pulau | Isi tiap kelas | Lampu menyala kalau |
| --- | --- | --- |
| Matematika | 6 bab | 10 lembar bab itu benar semua |
| Petualangan | 6 episode | Episodenya tamat |
| Main bebas | 9 permainan | Kelima misi mendapat bintang |
| IPA | 5 kegiatan, 6 mulai kelas 4 | Kegiatannya selesai |
| Tauhid | 1 game, 1 kisah nabi, 1 kisah sahabat | Kegiatannya selesai |
| Bahasa | 2 kegiatan | Kegiatannya selesai |
| Halaman Kila | 7 permainan bonus, 24 cerita, 2 Timbang Tepat | Permainan atau ceritanya pernah dimainkan |

Halaman Kila sama untuk semua kelas. Tanpa Halaman, TK B sampai kelas 3 punya 31 kegiatan dan kelas 4 sampai 6 punya 32.

## Empat keadaan

Setiap keadaan punya bentuk sendiri, jadi bisa dibedakan tanpa warna dan tanpa membaca.

| Keadaan | Gambar | Kalau diketuk |
| --- | --- | --- |
| Selesai | Lampu menyala | Main lagi |
| Sedang | Lampu setengah | Lanjutkan |
| Belum | Awan tipis, gambarnya tetap mengintip | Mulai |
| Terkunci | Gembok | Satu kalimat cara membukanya dan tombol ke sana |

Tidak ada persen, nilai merah, atau peringkat. Kunci pendamping membuka gembok, tetapi tidak menyalakan lampu.

## Alur layar

1. Helikopter Kila terbang masuk. Kalau ada kegiatan yang selesai sejak kunjungan terakhir, awannya tertiup dan lampunya menyala satu kali.
2. Helikopter berhenti di atas satu pulau saja. Tiap kunjungan sarannya bergiliran: yang sedang dimainkan, pulau yang belum pernah dikunjungi, lalu kegiatan berikutnya.
3. Anak mengetuk pulau. Helikopter turun, Kila menyebut nama pulaunya, dan kartu bergambar terbuka.
4. Anak mengetuk kartu dan langsung bermain.

**Daftar** menampilkan kegiatan yang sama sebagai kartu per halaman, dengan saringan kelas dan keadaan. Aplikasi mengingat mode dan kelas terakhir. **Semua kelas** memuat satu baris per kelas dan tautan ke jurnal.

## Berkas

| Berkas | Tugas |
| --- | --- |
| [rekap.mjs](../web/peta/rekap.mjs) | Menghitung keadaan tiap kegiatan dan saran. Fungsi murni, tanpa DOM |
| [peta.mjs](../web/peta/peta.mjs), [peta.css](../web/peta/peta.css) | Layar Peta, Daftar dan Semua kelas |
| [letak.mjs](../web/peta/letak.mjs) | Letak pulau di gambar. Ditulis oleh skrip potret, jangan diubah dengan tangan |
| [ucap.mjs](../web/peta/ucap.mjs) | 16 kalimat Kila |
| [permainan.mjs](../web/permainan.mjs) | Daftar sembilan Main bebas, dipakai bersama Arena |

Gambar laut dimuat bersamaan dengan kodenya, lalu pulau, awan dan nama tampil sekaligus. Kalau gambarnya belum datang dalam 4 detik, peta tetap terbuka dan gambarnya menyusul.

Peta tidak memuat Three.js. Gambarnya dipotret dari model 3D permainan dengan `npm run potret:peta`. Jalankan lagi kalau bentuk bangunan, tempat episode atau permainan Main bebas berubah. Pilihan `--coba=<folder>` menulis ke folder lain tanpa mengganti hasil sekarang.

`arkana.peta.v1` di penyimpanan browser mencatat mode, jumlah kunjungan dan lampu yang sudah pernah dilihat. `arkana.hadiah.v1` mendapat isian `main` untuk permainan bonus dan cerita yang benar-benar dimainkan. Simpanan sebelum 3.6.0 belum punya isian itu, jadi pintu yang sudah terbuka dianggap pernah dimainkan.

## Menambah kegiatan

Tambahkan kegiatannya di daftar asalnya, lalu sambungkan di `rekap.mjs`. Tes `tests/peta-kila.test.mjs` memeriksa jumlah kegiatan, tautan dan keadaannya. `npm run test:peta` memeriksa empat ukuran layar, lampu baru, gembok, saringan dan pemakaian tanpa internet.
