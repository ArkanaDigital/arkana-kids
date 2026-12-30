# Audio Arkana Kids

Sumber audio disimpan di [flow ElevenLabs Arkana Kids](https://elevenlabs.io/app/flows/sJ8GrfDyw1Q3avxyCalV). Akses memerlukan workspace yang sama. Seluruh rekaman sudah ada. Proses build tidak memerlukan text-to-speech, pembuatan ulang atau API key.

- `voices.json` memetakan 47 master, 7.121 klip, posisi dan durasi dalam milidetik serta lokasi MP3 pada web.
- `sources.json` merekam pilihan take per batch, voice ID dan ID setiap naskah untuk penelusuran. Kila memakai Aiko, Tera memakai Fikry, Lipat memakai Ego, dan Guru memakai Lunetta.
- `web/voice-map.mjs` memetakan teks dan peran di buku, peta, dan permainan. Kalimat lengkap didahulukan, lalu rangkaian frasa dan bilangan untuk respons yang berubah sesuai kondisi permainan.
- Master 24–29 memuat satu rekaman per teks untuk 435 kalimat Guru dan 78 kalimat Kila. Pengujian mencakup semua pilihan langkah pertama, tujuh sapaan peta dan sembilan kartu Main bebas. Percakapan yang dihasilkan dari kombinasi langkah berikutnya belum seluruhnya diperiksa.
- Master 30–47 berisi 3.264 potongan baru untuk soal, koreksi, peta, dan permainan. Dua potongan tambahan untuk variasi angka di E42 memakai kembali rekaman Guru dari master 17. Efek suara dan musik latar tetap terpisah.
- Sebelum membuat rekaman baru, jalankan audit di bawah dan cocokkan teks serta tokohnya dengan klip yang ada. Gunakan satu versi per teks. Untuk soal yang berubah, periksa juga urutan bilangan dan satuan dengan mendengarkan kalimat lengkap.

## Memperbarui rekaman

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
