# Pemeriksaan Arkana Kids 3.0

Kode aplikasi pada `99c36a1`, 30 Desember 2026. Data permainan memakai profil uji. Semua uji browser di sini memakai komputer macOS. Belum ada bukti pada perangkat anak, iPhone, Android atau stik fisik.

## Permainan IPA

| Kelas | Rekaman sentuh di Chrome | Hasil akhir | Paket offline | Klip dalam paket |
| --- | --- | --- | ---: | ---: |
| 4 | [Penjaga Observatorium](final-F4.mp4) | Prisma | 3.064.578 byte | 70 |
| 5 | [Operasi Menara Air](final-F5.mp4) | Peta | 3.267.114 byte | 78 |
| 6 | [Konvoi Teluk Pulang](final-F6.mp4) | Tiga cap | 3.383.094 byte | 74 |

Rekaman tanpa suara memakai Chrome 159, WebGL melalui Metal dan simulasi sentuh di 390 × 844. Video dimulai dengan empat catatan IPA buatan agar uji dapat diulangi dari menu game. Video F4 dan F6 berakhir pada ringkasan perjalanan. Sesudah itu skrip memeriksa penyimpanan dan main ulang. Untuk merekam ulang, siapkan folder kosong lalu jalankan `FINAL_RECORD=/path/to/folder FINAL_GPU=metal node qa/final.mjs sentuh` dengan FFmpeg. Chrome dapat dipilih lewat `CHROMIUM_PATH`.

| Pengujian | Hasil |
| --- | --- |
| `node qa/final.mjs sentuh` dan `node qa/final.mjs stik`, masing-masing juga dengan opsi `peta` | Dua skema × dua tampilan × tiga game mencapai akhir, menyimpan dan bisa diulang. Stik disimulasikan lewat Gamepad API standar. |
| `node qa/final-pulih.mjs` | R2, sambungan stik terputus, ganti ke sentuh, jeda, rotasi, jurnal, pemulihan WebGL, mode polos dan muat ulang lulus. |
| `node qa/lab.mjs` | Seluruh 28 kegiatan dan 158 langkah sampai Tanda, termasuk pemulihan alat kelas 4. |
| Perjalanan dari lembar ke jurnal | Urutan aksi uji lab dan final juga dijalankan bersama untuk kelas 4, 5 dan 6. Masing-masing menuntaskan empat kegiatan pada layar lalu masuk ke final, kembali ke jurnal dan main ulang. Tanpa mengisi progres awal. |
| `node qa/jalur.mjs` | Profil buatan dari versi 2.7, cache lama tanpa klip yang dicabut, perpindahan suara, kode, jurnal, unduhan terputus, lima paket dan pemulihan luring F4–F6 lulus. |
| `node qa/lab-offline.mjs` dan `node qa/tauhid-offline.mjs` | Audio MP3 dan pemulihan luring S0-F serta T0 lulus. |
| `node qa/tauhid.mjs` | T0–T6, dua akhir T6, tumpahan air, mode polos, RTL, jurnal lama dan pemulihan progres lulus. |
| WebKit desktop, 375 × 750 | Tampilan awal Matematika, IPA kelas 4, S0-F, T0 dan F4 dibuka dan diperiksa. |

## Matematika, suara dan data

- `npm test` lulus 569 tes. `npm run test:browser` lulus, termasuk pemindaian halaman 11, pertukaran luring ke daring, suara dan pemulihan jawaban. `node qa/qr.mjs` memeriksa QR buku dan 42 QR percobaan. Uji `tests/jalur.test.mjs` membaca kembali 38 QR baru lewat dekoder aplikasi.
- `node qa/layouts.mjs` memeriksa 420 lembar di 402 × 728, 320 × 568 dan 568 × 320. `node qa/pintu.mjs` lulus 22 pemeriksaan. `node qa/peta.mjs` dan `node qa/paket.mjs` lulus.
- `node qa/lintas.mjs` menjalankan E01–E42 pada profil yang sama dengan nilai sintetis. Semua episode tamat sekali dan konteks WebGL lama dilepas.
- `node qa/voice-flow.mjs --real-map` mencocokkan 1.014 pemutaran pada 42 episode, termasuk 84 panel Tanda bersuara dan 42 panel ayat tanpa suara sintetis. `node qa/voice-buku.mjs` dan `node qa/voice-bebas.mjs` tidak menemukan teks wajib yang kehilangan rekaman.
- Sampel dengar dialog tambahan mencakup UI-01, S4-21, T0-10, F4-01, F4-13, F5-11, F5-28 dan PS-06. Belum ada pemeriksaan pendengaran manusia atas seluruh pustaka.

## Pemeriksaan yang masih terbuka

Lakukan pengukuran dingin dan hangat di HP fisik, ukur p95 gambar dan respons sentuh serta penggunaan memori. Ulangi dengan DualShock 4 dan DualSense fisik. Lakukan uji prabaca dengan pendamping. Audit ilustrasi cetak seluruh edisi sebelumnya masih terbuka. [Matriks IPA](../ipa.md) serta [rujukan dan status pemeriksaan agama](../tauhid.md) menandai bagian yang menunggu guru sains dan penelaah agama. Belum ada izin distribusi ulang tilawah. Tidak ada tilawah sintetis atau rekaman terjemahan lama di aplikasi.
