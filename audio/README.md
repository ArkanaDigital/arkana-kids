# Audio game Arkana Kids

Sumber audio disimpan di [flow ElevenLabs Arkana Kids](https://elevenlabs.io/app/flows/sJ8GrfDyw1Q3avxyCalV). Akses memerlukan workspace yang sama. Seluruh rekaman sudah ada. Proses build tidak memerlukan text-to-speech, pembuatan ulang atau API key.

- `voices.json` memetakan 29 master, 3.855 klip, posisi dan durasi dalam milidetik serta lokasi MP3 pada web.
- `sources.json` merekam pilihan take per batch, voice ID dan ID setiap naskah untuk penelusuran. Kila memakai Aiko, Tera memakai Fikry, Lipat memakai Ego, dan Guru memakai Lunetta.
- `web/voice-map.mjs` memetakan teks dan peran di game. Kalimat lengkap didahulukan, lalu rangkaian frasa dan bilangan untuk respons yang berubah sesuai kondisi permainan.
- Master 24–29 memuat satu rekaman per teks untuk 435 kalimat Guru dan 78 kalimat Kila. Pengujian mencakup semua pilihan langkah pertama, tujuh sapaan peta dan sembilan kartu Main bebas. Percakapan yang dihasilkan dari kombinasi langkah berikutnya belum seluruhnya diperiksa.
- Sound effects, ambience, dan pembacaan dinamis lembar soal tetap terpisah.

## Memperbarui rekaman

Semua MP3 siap putar sudah ada di `web/assets/voices/` dan `web/assets/guru/`. Impor hanya diperlukan saat memperbarui klip. Siapkan 29 berkas `Arkana-Kids-VO-01.wav` sampai `Arkana-Kids-VO-29.wav` di luar repo. Importer juga menerima berkas bernama sama dengan ekstensi `.mp3`. Paket saat ini memakai sumber MP3 128 kbps dari konektor ElevenLabs dan klip akhir mono 64 kbps.

Untuk mengunduh melalui konektor, baca `packs[].content_asset_id` dengan `creative_get_available_assets` dalam kelompok maksimal 10 ID. Gabungkan hasilnya dan berikan JSON berisi `assets` ke stdin import dengan flag `--assets-stdin`. Jangan masukkan URL sementara atau kredensial ke repo. Diperlukan Python 3, FFmpeg dengan libmp3lame, dan Node.js 22.15 atau lebih baru.

```sh
python3 audio/import_voices.py /path/to/masters
node --test tests/voice-map.test.mjs
node qa/voice-flow.mjs --real-map
node qa/voice-flow.mjs
npm test
```

Import menyiapkan semua MP3 di direktori sementara dan memeriksa durasi master, urutan, serta sinyal suara sebelum mengganti klip. Jangan rilis tanpa MP3. Gunakan hanya konten web sebagai aset publik. Server Node di kids.arkana.app menyajikan direktori `web/`. Master dan manifes sumber tetap di luar direktori publik.

## Pemeriksaan

Periksa dialog E01, ketuk Lanjut saat suara masih dibacakan, hentikan pemutaran manual, lalu coba pergantian bab, Petunjuk, kartu Tanda, Pulau Kubus dan kedua neraca. Uji juga mode lambat, mute, tombol putar ulang dan offline setelah satu pemutaran online. Tes alur otomatis mensimulasikan browser dan penyelesaian playback. Tes tersebut tidak menilai pelafalan audio di perangkat asli.
