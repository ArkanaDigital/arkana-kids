# IPA lanjutan

Tujuh game 3D untuk topik yang belum ada di Percobaan dan Bengkel Kila: tubuh, hewan, daur hidup, bunyi, mesin sederhana dan rangkaian listrik. Satu game per kelas, kode `L0` sampai `L6`. Dibuka dari peta IPA atau dari Peta Kila. Game akhir kelas tetap hanya mensyaratkan empat percobaan.

| Kode | Game | Babak 1 | Babak 2 | Babak 3 |
| --- | --- | --- | --- | --- |
| L0 · TK B | Lima Indra Robot | Memasang mata, telinga, hidung, lidah dan tangan | Membawa benda ke indra yang tepat | Menebak isi kotak dari petunjuk |
| L1 · Kelas 1 | Rumah Hewan Robot | Mengantar hewan ke tempat hidupnya | Memilih makanannya | Mengelompokkan menurut jumlah kaki |
| L2 · Kelas 2 | Daur Kupu-kupu | Menyusun daur hidup searah panah | Memutar hari dan membaca lamanya | Daur katak dan ayam |
| L3 · Kelas 3 | Rangka dan Engsel | Merakit rangka | Menarik otot yang bekerja bergantian | Sendi engsel dan sendi bola |
| L4 · Kelas 4 | Studio Bunyi | Panjang penggaris dan tinggi bunyi | Ayunan dan kuat bunyi, membaca gelombang | Telepon tali |
| L5 · Kelas 5 | Katrol dan Roda Gigi | Katrol satu sampai tiga tali | Arah dan jumlah putaran roda gigi | Diagram batang tenaga |
| L6 · Kelas 6 | Kota Listrik | Penghantar, baterai dan lampu | Seri dan paralel | Simbol dan denah kota |

## Rujukan

Topiknya dibandingkan dengan [kurikulum sains Inggris](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study), lalu disesuaikan dengan kelas Indonesia. Isinya masih menunggu telaah guru.

## Penyederhanaan

- **Katrol** dihitung tanpa gesekan dan tanpa berat katrol. Peti 60 newton memerlukan 60, 30 dan 20 newton. Catatan pendamping menjelaskan bahwa katrol sungguhan terasa sedikit lebih berat.
- **Daur kupu-kupu** memakai contoh 4 hari telur, 14 hari ulat dan 10 hari kepompong. Lamanya berbeda menurut jenis dan cuaca.
- **Otot** digambar sebagai satu otot depan dan satu otot belakang.
- **Terang lampu** hanya membandingkan lebih terang dan lebih redup, tanpa angka.

## Aturan isi

- Semua hewan dan tokoh percobaan berupa robot mainan berwajah lampu. Wajahnya ikut hilang saat tombol wajah dimatikan.
- Percobaan listrik di rumah hanya memakai satu baterai kecil. Stopkontak, aki dan baterai kancing disebut sebagai larangan.
- Studio Bunyi memakai getaran benda, tanpa alat musik dan tanpa lagu.
- Jawaban keliru dijawab dengan petunjuk, tanpa nilai atau peringkat.

## Berkas

Rangkanya sama dengan [Ruang & Bentuk](ruang.md). Soal dan kalimatnya ada di [karya-soal-ipa.mjs](../web/jalur/karya-soal-ipa.mjs), panggungnya di [karya/](../web/jalur/karya/), robot hewannya di [robot-hewan.mjs](../web/jalur/robot-hewan.mjs).

`tests/karya.test.mjs` menghitung ulang semua jawaban. `node qa/karya.mjs L` memainkan ketujuh game di browser.
