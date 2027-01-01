# Ruang & Bentuk

Tujuh game 3D untuk pelajaran Matematika, satu per kelas. Isinya mengisi bagian yang belum ada di 420 lembar Jejak Angka: bentuk, ruang, sudut, koordinat, data dan peluang. Game [IPA lanjutan](ipa-lanjutan.md) memakai rangka yang sama. Dibuka dari kartu **Ruang & Bentuk** di beranda Matematika, dari Peta, atau dengan kode `R0` sampai `R6`.

Setiap game punya tiga babak: menemukan dengan tangan, memakainya untuk membangun, lalu membaca data atau peluang. Babak yang sudah selesai tersimpan, jadi anak bisa berhenti dan melanjutkan.

| Kode | Game | Babak 1 | Babak 2 | Babak 3 |
| --- | --- | --- | --- | --- |
| R0 · TK B | Lubang Bentuk | Memutar benda sampai masuk lubangnya | Menebak lalu mencoba mana yang menggelinding | Menjajarkan benda menjadi grafik |
| R1 · Kelas 1 | Kota Balok Ajaib | Membangun menara, gerbang dan istana | Melanjutkan pola pagar | Piktogram isi kota |
| R2 · Kelas 2 | Taman Cermin | Melengkapi pola di seberang cermin | Menghitung sisi dan sudut | Diagram batang bunga |
| R3 · Kelas 3 | Gerbang Putar | Seperempat, setengah dan tiga perempat putaran | Menuntun robot lewat labirin | Diagram batang berskala 2 dan 5 |
| R4 · Kelas 4 | Pabrik Kotak | Melipat jaring-jaring menjadi kubus | Membangun dari tampak depan, atas dan samping | Diagram garis suhu |
| R5 · Kelas 5 | Menara Sinar | Mengukur sudut dengan busur derajat | Sudut pada garis lurus dan segitiga | Pasti, mungkin, mustahil |
| R6 · Kelas 6 | Peta Empat Penjuru | Titik koordinat di empat kuadran | Menggeser dan mencerminkan pulau | Diagram lingkaran dan peluang |

## Rujukan

Materi dibandingkan dengan tiga kurikulum resmi. Urutannya disesuaikan dengan kelas Indonesia dan masih menunggu telaah guru.

| Topik | [Jerman, KMK 2022](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2022/2022_06_23-Bista-Primarbereich-Mathe.pdf) | [Inggris, 2014](https://assets.publishing.service.gov.uk/media/5a7da548ed915d2ac884cb07/PRIMARY_national_curriculum_-_Mathematics_220714.pdf) | [Singapura, 2021](https://www.moe.gov.sg/api/media/92bff26d-b2b4-4535-b868-b8415c744b91/2021-Primary-Mathematics-Syllabus-P1-to-P6-Updated-October-2025.pdf) |
| --- | --- | --- | --- |
| Bangun datar dan ruang, simetri | ✓ | ✓ | ✓ |
| Jaring-jaring kubus | ✓ | ✓ | ✓ |
| Sudut dan putaran | sebagian | ✓ | ✓ |
| Koordinat empat kuadran | | ✓ kelas 6 | |
| Diagram batang, garis, lingkaran | sebagian | ✓ | ✓ |
| Peluang | ✓ | | |

## Aturan isi

- Peluang memakai kelereng warna di dalam kantong. Tidak ada dadu dan tidak ada taruhan.
- Robotnya mainan berwajah lampu. Wajahnya ikut hilang saat tombol wajah dimatikan.
- Jawaban keliru dijawab dengan petunjuk, tanpa nilai, persen atau peringkat.
- Setiap game ditutup dengan kartu Tanda: satu ayat dengan tilawah asli, pesan, pertanyaan dan kegiatan di rumah.

## Berkas

| Berkas | Isi |
| --- | --- |
| [karya.mjs](../web/jalur/karya.mjs) | Rangka bersama: babak, soal, petunjuk, simpan dan lanjut |
| [karya/](../web/jalur/karya/) | Satu panggung 3D per game |
| [karya-soal-ruang.mjs](../web/jalur/karya-soal-ruang.mjs) | Soal dan kalimat. Hanya dimuat saat bermain |
| [karya-isi.mjs](../web/jalur/karya-isi.mjs) | Judul, tujuan dan kartu Tanda |
| [jari.mjs](../web/jalur/jari.mjs) | Geser, atau ketuk benda lalu ketuk tempatnya |
| [robot.mjs](../web/jalur/robot.mjs) | Robot mainan bersendi |

`tests/karya.test.mjs` menghitung ulang semua jawaban geometri dan data. `npm run test:karya` memainkan ketujuh game di browser. Contoh lain:

```sh
LAYAR=844x390 node qa/karya.mjs R3   # layar rebah, satu game
CARA=ketuk node qa/karya.mjs R       # tanpa menggeser
LURING=1 node qa/karya.mjs R0        # simpan paket, lalu putus jaringan
```
