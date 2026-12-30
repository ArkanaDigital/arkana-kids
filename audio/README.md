# Audio game Arkana Kids

Sumber audio disimpan di [flow ElevenLabs Arkana Kids](https://elevenlabs.io/app/flows/sJ8GrfDyw1Q3avxyCalV). Akses memerlukan workspace yang sama. Seluruh rekaman sudah ada. Proses build tidak memerlukan text-to-speech, pembuatan ulang atau API key.

- `voices.json` memetakan 23 master, 3.342 klip, posisi dan durasi dalam milidetik serta lokasi MP3 pada web.
- `sources.json` merekam pilihan take per batch, voice ID dan ID setiap naskah untuk penelusuran. Kila memakai Aiko, Tera memakai Fikry, Lipat memakai Ego, dan Guru memakai Lunetta.
- `web/voice-map.mjs` memetakan teks dan peran di game. Kalimat lengkap didahulukan, lalu rangkaian frasa dan bilangan untuk respons yang berubah sesuai kondisi permainan.
- Sound effects, ambience, dan pembacaan dinamis lembar soal tetap terpisah.

## Build

Siapkan 23 berkas `Arkana-Kids-VO-01.wav` sampai `Arkana-Kids-VO-23.wav` di luar direktori web. Untuk mengunduh melalui konektor ElevenLabs, baca `packs[].content_asset_id` dengan `creative_get_available_assets` lalu berikan JSON hasil `assets` ke stdin import dengan flag `--assets-stdin`. Jangan masukkan URL sementara atau kredensial ke repo. Import juga dapat memakai salinan master yang sudah diunduh. Diperlukan Python 3, FFmpeg dengan libmp3lame, dan Node.js 22.15 atau lebih baru.

```sh
python3 audio/import_voices.py /path/to/masters
REQUIRE_VOICE_ASSETS=1 node --test tests/voice-map.test.mjs
node qa/voice-flow.mjs --real-map
node qa/voice-flow.mjs
npm test
```

Import menyiapkan semua MP3 di direktori sementara dan memeriksa durasi master, urutan, serta sinyal suara sebelum mengganti klip. Jangan rilis tanpa MP3. Gunakan hanya konten web sebagai aset publik. Deploy melalui checkout OpenAI Sites yang aktif untuk kids.arkana.app dengan konfigurasi hosting, Worker, data, dan audience yang sudah ada.

## Pemeriksaan

Periksa dialog E01, ketuk Lanjut saat suara masih dibacakan, hentikan pemutaran manual, lalu coba pergantian bab, Petunjuk, kartu Tanda, Pulau Kubus dan kedua neraca. Uji juga mode lambat, mute, tombol putar ulang dan offline setelah satu pemutaran online. Tes alur otomatis mensimulasikan browser dan penyelesaian playback. Tes tersebut tidak menilai pelafalan audio di perangkat asli.
