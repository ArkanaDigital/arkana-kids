# Petualangan: Kila dan Tujuh Cahaya

Kontrak bersama untuk game petualangan 3D (epic #1). Dokumen ini dipakai semua orang yang mengerjakan
episode. Backlog di GitHub Issues adalah bahan cerita dan contoh angka, bukan aturan mati. Kalau ada
cara yang lebih baik untuk anak, pakai cara itu dan tulis alasannya di bagian "Perubahan dari backlog".

## Peta berkas

| Berkas | Isi | Boleh impor Three? |
|---|---|---|
| `web/petualangan/logika.mjs` | `wadah`, `bervarian`, `pemain`, `cukupkan`, `urutkan`, `periksaSoal`, `pengacak` | tidak |
| `web/petualangan/naskah.mjs` | daftar 7 musim dan 42 episode, `muatEpisode(id)` | tidak |
| `web/petualangan/musimN/eXX.mjs` | naskah dan logika satu episode | tidak |
| `web/petualangan/musimN/dunia.mjs` | dunia 3D satu musim dan pajangan tiap babak | ya, lewat `mesin/` |
| `web/petualangan/mesin/*` | mesin 3D bersama: bahan, bentuk, langit, air, tokoh, kamera, sentuhan | ya |
| `web/petualangan/nilai.mjs`, `akses.mjs`, `simpan.mjs` | nilai bab, syarat masuk, penyimpanan | tidak |
| `web/petualangan/tanda.mjs` | 42 tanda kebesaran Allah dan ayatnya | tidak |
| `web/petualangan/bunyi.mjs` | suasana dan efek suara | tidak |

Gaya kode mengikuti repo: modul ES tanpa framework, spasi dua, tanpa titik koma, nama berbahasa
Indonesia, padat, komentar hanya untuk alasan yang tidak terlihat dari kode. Semua tulisan untuk anak
berbahasa Indonesia.

## Satu episode

```js
export default {
  id:'E08',
  alur:[
    {jenis:'cerita', id:'buka', tempat:'bengkel', kata:[{oleh:'kila', rasa:'heran', kata:'…'}]},
    {jenis:'jelajah', ke:'penggulung', kata:'Ajak Kila ke roda penggulung.'},
    {jenis:'coba', id:'cincin', tempat:'penggulung', tugas:'Gerakkan roda kedua.',
      buka:[…kata], soal, tutup:[…kata]},
    {jenis:'tanda', tempat:'penggulung'},
    {jenis:'cerita', id:'tutup', tempat:'gudang', kata:[…]}
  ]
}
```

- `oleh`: `kila`, `tera`, `lipat`, atau `guru`. `rasa` (opsional): `senang`, `semangat`, `heran`,
  `cemas`, `tenang`, `sedih`, `malu`.
- `tempat`: nama titik di dunia 3D musim itu. Pakai sedikitnya **dua tempat berbeda** per episode dan
  **dua sampai tiga** langkah `coba`. Satu musim adalah satu dunia yang terus berubah, jadi tempat boleh
  dipakai lagi di episode lain.
- `jenis:'tanda'` muncul tepat sekali, sesudah percobaan terakhir atau di antara dua percobaan. Isinya
  dari `tanda.mjs`, jadi naskah cukup menyebut tempatnya.
- Satu `kata` adalah satu balon ucapan yang juga dibacakan. TK dan kelas 1 paling banyak 12 kata, kelas
  2–3 paling banyak 16, kelas 4–6 paling banyak 22. Satu langkah paling banyak 4 balon.

## Satu percobaan (`soal`)

Antarmukanya sama untuk semua babak. Hampir semua cukup memakai `wadah(def)`. Kalau tidak cukup, tulis
objek sendiri dengan fungsi yang sama.

| Fungsi | Arti |
|---|---|
| `varian` | banyaknya susunan angka. Varian 0 adalah contoh di backlog, sedikitnya dua varian lain untuk main ulang |
| `awal(v)` | keadaan awal, JSON biasa |
| `aksi(s,a)` | `{state,kejadian}` untuk gerakan sah, `{tolak:'alasan'}` untuk yang tidak. Tidak mengubah `s` |
| `beres(s)` | percobaan selesai |
| `umpan(s,kejadian)` | `{nada,kata}` sesudah tiap gerakan. `nada`: `kurang`, `maju`, `lebih`, `pas` |
| `langkah(s)` | satu gerakan yang menolong dari keadaan **mana pun**, juga sesudah anak salah susun |
| `petunjuk(s)` | tiga kalimat: pertanyaan, hal yang perlu diamati, lalu pengantar contoh gerak |
| `baca(s)` | angka turunan untuk tampilan 3D |
| `mungkin(s)` | semua gerakan yang sah |

Jenis gerakan: `pindah {benda,ke,slot?}`, `kemas {wadah}`, `buka {benda}`, `putar {alat,nilai}`,
`tekan {alat}`. Mesin 3D memetakan seret, ketuk dan papan ketik ke lima gerakan itu.

Aturan main yang membuat percobaan terasa seperti permainan, bukan kuis:

1. **Anak mengubah benda, dunia menjawab.** Tidak ada pilihan ganda, isian angka, hitung mundur atau
   nyawa. Setiap gerakan mengubah sesuatu yang terlihat, termasuk gerakan yang keliru.
2. **Kelebihan harus bisa terjadi.** Sediakan tempat dan benda cadangan supaya anak menemukan sendiri
   mengapa sebuah susunan belum pas. Jangan menolak gerakan hanya karena bukan jawabannya. `tolak` dipakai
   untuk hal yang memang mustahil secara fisik.
3. **Singkat.** Jalan tercepat 2–12 gerakan. Kalau bilangannya besar, pindahkan kemasan (batang 10, kubus
   100, gerbong) atau putar alat, jangan menyuruh menyeret 24 benda satu per satu.
4. **Terima semua cara yang benar.** Periksa keadaan akhir, bukan urutan gerakan.
5. **Jangan membocorkan jawaban** di `tugas`, `buka` atau `umpan`. Umpan menyebut akibat yang terlihat
   (“Ujungnya turun”), bukan perintah angka (“Tambah 2 lagi”). Petunjuk ketiga hanya mengantar contoh
   gerak yang diputar mesin dari `langkah(s)`.
6. **Selalu bisa dibatalkan** dan tidak pernah buntu. `periksaSoal` membuktikannya dengan gerakan acak.
7. **Angka selalu bersatuan** kalau bendanya bersatuan (Rp, cm, liter, menit). Hitung dalam bilangan bulat
   (ml, cm, gram, menit), tampilkan pecahan sebagai pecahan.

Jalankan `node --test tests/petualangan.test.mjs`. Tes itu memeriksa bentuk naskah semua episode yang
sudah ada dan memainkan setiap babak dari ratusan keadaan acak. Contoh angka di backlog ditulis sebagai
tes tersendiri di `tests/musimN.test.mjs`.

## Rupa benda dan alat baku

Mesin 3D menyediakan model untuk nama-nama ini. Pakai nama yang sama supaya bentuk, bunyi dan gerakannya
konsisten di semua musim. Musim boleh menambah rupa sendiri di `dunia.mjs`-nya.

- **Benda** (`rupa`): `balok`, `baterai`, `sel`, `batang` (10 sel), `kubus` (100 sel), `keping`, `kantong`
  (10 keping), `koin`, `uang`, `kait`, `gulung`, `ikat` (10 gulung), `papan`, `pelampung`, `kapsul`,
  `prisma`, `ubin`, `beban`, `pita`, `lensa`, `suar`, `bilah`, `modul`.
- Sifat benda selain `rupa`, `nilai`, `nama`: `label` (tulisan di badan benda, dengan satuan), `warna`
  (`merah`, `kuning`, `biru`, `hijau`, `ungu`, `jingga`, `putih`), `panjang` atau `besar` untuk ukuran.
- **Alat** (`alat:{id:{rupa,…}}`): `jam` (nilai dalam menit sejak 00.00), `roda` (berhenti di tiap langkah),
  `engkol`, `katup`, `geser`, `tuas` (0 atau 1). **Tombol** (`tekan`): `rupa:'tombol'` atau `'tuas'`.

## Tauhid di dalam permainan

Tauhid hadir di dua lapis. Keduanya terbuka: orang tua dapat membaca penjelasan lengkapnya di halaman
pendamping. Tidak ada pesan yang disembunyikan atau dikilatkan.

**Lapis sadar.** Anak mendengar dan melihatnya.

- Episode dibuka dengan bismillah dan ditutup dengan alhamdulillah, diucapkan tokoh secara wajar.
- Rencana memakai “insya Allah”. Kagum memakai “masya Allah” atau “subhanallah”. Bertemu teman memakai salam.
- Satu tanda kebesaran Allah per episode menghubungkan matematika episode itu dengan ayat.
- Naik kapal atau kereta mengingatkan pada doa safar (Az-Zukhruf 13–14), yang isinya juga tentang pulang.

**Lapis rasa.** Tidak diterangkan kepada anak, tetapi membentuk seluruh dunia.

- Satu matahari menerangi semua benda, jadi semua bayangan jatuh ke arah yang sama. Benda langit beredar
  teratur dan tidak pernah bertabrakan.
- Kila awalnya menganggap cahayanya miliknya dan takut padam. Sedikit demi sedikit ia paham cahayanya
  titipan Allah, dan titipan dipakai untuk menolong. Tera belajar jujur ketika jarumnya keliru. Lipat selalu
  menyisakan tempat untuk yang lain.
- Hasil baik datang dari usaha, ukuran yang tepat dan pertolongan Allah. Tidak pernah karena untung-untungan.
- Timbangan jujur, sisa dikembalikan, air tidak dibuang, yang dipinjam disebut dan dikembalikan, yang
  tertinggal ditunggu.
- Cerita tentang *pulang*. Yang paling akhir pun ditunggu.

**Pagar yang tidak boleh dilewati.**

- Tidak ada benda, cahaya, suara, tokoh atau bentuk yang menggambarkan atau mewakili Allah, malaikat, nabi
  atau sahabat. Mercusuar, cahaya ketujuh dan matahari hanyalah ciptaan.
- Tidak ada sihir, ramalan, jimat, dewa-dewi, “keberuntungan”, “takdir bintang” atau “alam semesta” yang
  memberi. Hindari kata *ajaib*, *sakti*, *magis*, *beruntung*, *hoki*.
- Gunakan ayat utuh dari `tanda-ayat.mjs` serta rujukan Sunnah sahih sesuai [pedoman dalil](tauhid.md).
  Nas, terjemahan dan dialog berada di tempat berbeda. Tokoh boleh mengucapkan zikir pendek dan salam.
- Tidak menakut-nakuti dengan azab, dosa atau neraka. Salah berarti mencoba lagi.
- Tidak ada alat musik dan lagu. Aplikasi ini memakai bunyi benda dan alam.
- Tidak ada penggambaran makhluk hidup, termasuk bayangan dan hiasan. Semua tokoh adalah benda mati.

## Perubahan dari backlog

| Backlog | Di sini | Alasan |
|---|---|---|
| Semua episode terkunci sampai 10 lembar selesai | Bab 1 tiap jenjang langsung bisa dimainkan | Anak merasakan gamenya dulu, lalu punya alasan menyelesaikan latihan |
| Masuk pertama hanya dari akhir Lembar 10 | Kalau syarat terpenuhi, peta juga bisa membuka episodenya | Syaratnya nilai, bukan letak tombol |
| — | Kunci pendamping membuka semua episode di perangkat itu | Orang tua, guru dan penguji perlu melihat isinya |
| Hasil diingat sekali tamat | Tiap percobaan punya beberapa susunan angka | Main ulang tetap menantang |
| Percobaan selesai begitu jumlahnya pas | Lima babak TK B ditutup dengan gerakan sengaja: tuas, pintu, bendera, kunci, memanggil Kila | Sentuhan yang kebetulan pas tidak menamatkan percobaan |
| E03: kabel dan pintu | Tenda yang diangkat lentera, lalu pawai | Anak memilih sendiri kapan menambah dan kapan mengurangi |
| E07 | Ada babak "di antara" | Letak bilangan terasa sebagai tinggi pita, bukan hanya urutan |
| E08, E09, E11, E13 | Menarik satu benda ikut membawa yang di belakangnya, dan papan pintu menukar sepuluh sekaligus | Anak kelas 1 dan 2 tidak perlu menyeret belasan benda satu per satu |
| E10: satu pasangan bilangan | Dua tiang memakai kedua pasangan | Anak melihat 10 punya lebih dari satu pasangan |
| E11 | Tiga peti, dan kaitnya hanya memegang satu benda | Seratus hanya bisa diangkat kalau sudah diikat |
| E12 | Dua celah diukur dengan balok yang sama | Banyak balok baru bisa dibandingkan kalau baloknya sama besar |
| E16: 3 × 8 disusun dari awal | 3 × 8 didapat dengan mengelompokkan ulang 6 × 4 | Banyak panelnya tetap, yang berubah kelompoknya |
| E18: menghitung kembalian | Kembalian ditimbang | Semua susunan koin yang benar diterima |
| E20 | Lipat memakai satu kaca sebagai ganjal pintu dan lupa mencatat | Memeriksa hitungan jadi punya alasan |
| E21 | Lengan pemantul bisa dilipat | Muncul cara membagi ketiga: 36 : 9 |
| E22: dua matahari | Yang kedua pantulan, dan kiosnya tanpa penjaga | Mataharinya tetap satu, dan kejujuran punya tempat |
| E24 | Ada babak mengerek lensa | Anak sendiri yang memulai akhir musim |
| E25, E26, E29 | Terbang naik, kurung bersarang, tali yang panjangnya tetap | Bilangan besar, urutan operasi, dan keliling terasa sebagai gerak |
| E31, E35 | Pipa bercabang; air yang sama di dua alas | Akibat pilihan terlihat di tempat lain, dan volume tetap walau bentuknya berubah |
| E33 | Ada garis perdelapan dan celah kedua | Anak menemukan garis yang cocok untuk dua pecahan, bukan diberi tahu |
| E38 | Meja lembarannya 5 m | Tarikan yang asal membuang bahan, jadi ada yang perlu diperkirakan |
| E39 | Rute dua ruas dengan tiga skala peta | Skala dipakai, bukan hanya dibaca |
| E41 | Pipa ketiga | Membuka semuanya justru meluap |
| E42 | Lipat hanya berlayar di jalur yang sudah dibuktikan kapal bayangan | Tidak ada jalan buntu di akhir cerita |
| 140 KiB untuk Three.js | 160 KiB | Satu unduhan sekarang melayani peta, 42 episode, dan 9 game |
