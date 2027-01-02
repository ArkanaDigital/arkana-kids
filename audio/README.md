# Audio Arkana Kids

Sumber audio Matematika disimpan di [flow ElevenLabs Arkana Kids](https://elevenlabs.io/app/flows/sJ8GrfDyw1Q3avxyCalV). Akses memerlukan workspace yang sama. Semua klip yang aktif tersedia di repo. Proses build tidak memerlukan text-to-speech, pembuatan ulang atau API key.

- `voices.json` memetakan 47 master, 7.121 posisi klip, termasuk 51 ID yang ditarik dalam `withdrawn`, waktu mulai dan durasi dalam milidetik serta lokasi MP3 pada web.
- `sources.json` merekam pilihan take per batch, voice ID dan ID setiap naskah untuk penelusuran. Kila memakai Aiko, Tera memakai Fikry, Lipat memakai Ego, dan Guru memakai Lunetta.
- `web/voice-map.mjs` memetakan teks dan peran di buku, peta, dan permainan. Kalimat lengkap didahulukan, lalu rangkaian frasa dan bilangan untuk respons yang berubah sesuai kondisi permainan.
- Master 24–29 memuat satu rekaman per teks untuk 435 kalimat Guru dan 78 kalimat Kila. Pengujian mencakup semua pilihan langkah pertama, tujuh sapaan peta dan sembilan kartu Main bebas. Percakapan yang dihasilkan dari kombinasi langkah berikutnya belum seluruhnya diperiksa.
- Master 30–47 berisi 3.264 potongan baru untuk soal, koreksi, peta, dan permainan. Dua potongan tambahan untuk variasi angka di E42 memakai kembali rekaman Guru dari master 17. Efek suara dan musik latar tetap terpisah.
- Sebelum membuat rekaman baru, jalankan audit di bawah dan cocokkan teks serta tokohnya dengan klip yang ada. Gunakan satu versi per teks. Untuk soal yang berubah, periksa juga urutan bilangan dan satuan dengan mendengarkan kalimat lengkap.

## Rekaman IPA dan Tauhid

[Flow Teluk Pulang dan Titipan di Meja Kila](https://elevenlabs.io/app/flows/ARyQ3elsiKA8iLYI8zrA) memuat 79 take Eleven v4. [Dialog](../web/jalur/dialog.mjs) memetakan baris IPA, Tauhid dan Bahasa ke peran dan klip. Ada 462 baris awal dan sembilan tambahan prabaca. S0-01 dan UI-09 memakai kembali klip Kila. Sebanyak 468 klip diambil dari rekaman sesuai waktu kata dan batas jeda. Total penggunaan yang dilaporkan Flow 13.590,14 kredit. Ketukan, bel, air, angin dan mesin dibuat secara lokal oleh [efek.mjs](../web/jalur/efek.mjs). Tidak ada rekaman anak.

[Manifes jalur](jalur.json) berisi ID generasi, suara, posisi potong dan pengali volume. Untuk membangun ulang, sediakan sumber MP3 eksternal dengan nama `batch-00.mp3` hingga `batch-78.mp3`. Jalankan dari akar repo.

```sh
python3 audio/import_jalur.py /path/to/takes
npm run build:offline
node --test tests/jalur.test.mjs
```

Jumlah MP3 publik 11.080, terdiri dari 7.070 klip lama yang aktif, 468 klip IPA dan Bengkel Kila, 2.040 klip bonus, cerita dan Bahasa, 1.010 klip Tauhid dan Ibadah, 191 klip Ruang & Bentuk, 196 klip IPA lanjutan, 16 suara Peta, serta 89 [rekaman tilawah](tilawah.md) dari MP3Quran. Importer lama melewati ID yang ditarik sambil mempertahankan offset setiap master. Tidak ada tilawah sintetis. Bacaan hadis dan terjemahan menunggu [telaah](../docs/tauhid.md). Uji sampel tidak menggantikan pemeriksaan pelafalan dan persetujuan isi oleh penelaah.

## Rekaman Tauhid

[Flow Tauhid](https://elevenlabs.io/app/flows/x65ISIRgvUyYZ1zvQA88) memuat 23 take Eleven v4 untuk 7 game dan 14 kisah, total 22.511 kredit. Tujuh take lagi untuk game Ibadah & Akidah ada di [flow Ruang & Bentuk](https://elevenlabs.io/app/flows/UBMT0ZnUCKmn2HQYx2Wu), 12.654 kredit. [Manifes rekaman](tauhid-rekaman.json) memotongnya menjadi 1.010 klip `tauhid-<kode>.mp3` dan mencatat kalimat yang dibaca. [Daftar kalimat](tauhid.json) dibuat dari naskah aplikasi dengan `node src/kisah.mjs`. Dua puluh satu kalimat yang sama persis memakai klip yang sudah ada.

Guru membacakan cerita, ayat terjemahan dan ringkasan hadis. Tidak ada tokoh yang menyuarakan nabi atau sahabat. Tilawah tetap dari MP3Quran.

```sh
python3 audio/import_jalur.py /path/to/masters tauhid-rekaman.json
npm run build:offline
node --test tests/kisah.test.mjs
```

Kalau telaah ustaz mengubah sebuah kalimat, tes di atas akan gagal. Tulis kodenya di `belum` pada `web/jalur/tauhid-suara.mjs` supaya kalimat baru tampil sebagai teks sampai direkam ulang.

## Rekaman Ruang & Bentuk dan IPA lanjutan

[Flow Ruang & Bentuk](https://elevenlabs.io/app/flows/UBMT0ZnUCKmn2HQYx2Wu) memuat take Eleven v4 untuk keduanya: 10.729 kredit untuk Ruang & Bentuk dan 10.754 kredit untuk IPA lanjutan. [Manifes karya](karya.json) memotongnya menjadi 191 dan 196 klip `karya-<kode>.mp3`. Naskahnya ada di `web/jalur/karya-soal-ruang.mjs`, `karya-soal-ipa.mjs` dan `karya-isi.mjs`. Kalimat yang berubah dan belum direkam ulang ditulis di `belum` pada `web/jalur/karya-suara.mjs`.

```sh
python3 audio/import_jalur.py /path/to/masters karya.json
npm run build:offline
node --test tests/karya.test.mjs
```

## Rekaman bonus, cerita dan Bahasa

[Flow bonus](https://elevenlabs.io/app/flows/3e1zuOS6s2aOrYoS5JKB) memuat 96 take Eleven v4 dan efek suara, total 54.660 kredit. [Manifes bonus](bonus.json) memotongnya menjadi 2.040 klip:

| Awalan klip | Isi | Naskah |
| --- | --- | --- |
| `cerita-`, `cerita-en-` | 24 cerita, Indonesia dan Inggris | `web/bonus/naskah.mjs`, `naskah-en.mjs` |
| `bonus-`, `bonus-en-` | Ucapan Halaman, pintu dan permainan | `web/bonus/ucap.mjs`, `ucap-en.mjs` |
| `mainan-`, `teka-`, `fakta-` dan versi `-en-` | Nama, teka-teki dan fakta 48 mainan | `web/bonus/daftar.mjs`, `ucap-en.mjs`, `fakta.mjs` |
| `jalur-B`, `jalur-suku-`, `jalur-kata-`, `jalur-word-` | Materi Bahasa dan bunyi tiap gerbong | `web/jalur/bahasa-isi.mjs` |
| `sfx-` | Efek mainan, permainan dan Lab Kila. Efek lab dibuat oleh [bunyi_lab.py](bunyi_lab.py), bukan rekaman | `web/bonus/bunyi.mjs` |

Kalimat Inggris Guru dibacakan Emma. Kila, Tera dan Lipat memakai suara yang sama dalam kedua bahasa. Untuk membangun ulang, sediakan folder yang berisi `take/<generation_id>.mp3`:

```sh
python3 audio/import_jalur.py /path/to/masters bonus.json
npm run build:offline
node --test tests/bonus.test.mjs tests/jalur.test.mjs
```

## Rekaman Peta Kila

Dua take Eleven v4 di flow bonus, 347 kredit, dipotong menjadi 16 klip `peta-<kunci>.mp3` menurut [manifes peta](peta.json). Naskahnya ada di `web/peta/ucap.mjs`. Ke-16 klip ikut tersimpan saat aplikasi dipasang.

```sh
python3 audio/import_jalur.py /path/to/masters peta.json
```

## Memperbarui rekaman Matematika

Semua MP3 siap putar sudah ada di `web/assets/voices/` dan `web/assets/guru/`. Impor hanya diperlukan saat memperbarui klip. Siapkan 47 berkas `Arkana-Kids-VO-01.wav` sampai `Arkana-Kids-VO-47.wav` di luar repo. Importer juga menerima berkas bernama sama dengan ekstensi `.mp3`. Paket saat ini memakai sumber MP3 128 kbps dari konektor ElevenLabs dan klip akhir mono 64 kbps.

Master 30–47 dirangkai lokal dari audio Flow. Gunakan berkas WAV lokal untuk kelompok ini. Di `sources.json`, `cuts` mengikuti urutan `lines` dengan waktu mulai dan akhir dalam milidetik pada rekaman sumber dan pengali amplitudo. `excerpts` mencatat ID klip lama serta waktu mulai dan akhir potongan pada MP3 tersebut.

Untuk mengunduh master 1–29 melalui konektor, baca `packs[].content_asset_id` dengan `creative_get_available_assets` dalam kelompok maksimal 10 ID. Gabungkan hasilnya dan berikan JSON berisi `assets` ke stdin import dengan flag `--assets-stdin`. Jangan masukkan URL sementara atau kredensial ke repo. Diperlukan Python 3, FFmpeg dengan libmp3lame, dan Node.js 22.15 atau lebih baru.

```sh
python3 audio/import_voices.py /path/to/masters
node --test tests/voice-map.test.mjs tests/frasa.test.mjs
node qa/voice-buku.mjs
node qa/voice-bebas.mjs
node qa/voice-flow.mjs --real-map
node qa/voice-flow.mjs
npm test
```

Import menyiapkan semua MP3 di direktori sementara dan memeriksa durasi master, urutan, serta sinyal suara sebelum mengganti klip. Jangan rilis tanpa MP3. Gunakan hanya konten web sebagai aset publik. Server Node di kids.arkana.app menyajikan direktori `web/`. Master dan manifes sumber tetap di luar direktori publik.

## Pemeriksaan

Periksa dialog E01, ketuk Lanjut saat suara masih dibacakan, hentikan pemutaran manual, lalu coba pergantian bab, Petunjuk, kartu Tanda, Pulau Kubus dan kedua neraca. Uji juga mode lambat, mute, tombol putar ulang dan offline setelah satu pemutaran online. Tes alur otomatis mensimulasikan browser dan penyelesaian playback. Tes tersebut tidak menilai pelafalan audio di perangkat asli.
