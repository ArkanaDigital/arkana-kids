# Pemeriksaan Arkana Kids 3.0

Rekaman awal memakai kode `99c36a1`. Pemeriksaan pembaruan 3.0.1 memakai `db17935`, 30 Desember 2026. Data permainan memakai profil uji. Semua uji browser di sini memakai komputer macOS. Belum ada bukti pada perangkat anak, iPhone, Android atau stik fisik.

## Permainan IPA

| Kelas | Rekaman sentuh di Chrome | Hasil akhir | Paket offline | Klip dalam paket |
| --- | --- | --- | ---: | ---: |
| 4 | [Penjaga Observatorium](final-F4.mp4) | Prisma | 3.065.183 byte | 70 |
| 5 | [Operasi Menara Air](final-F5.mp4) | Peta | 3.267.719 byte | 78 |
| 6 | [Konvoi Teluk Pulang](final-F6.mp4) | Tiga cap | 3.383.699 byte | 74 |

Ukuran mengikuti manifest 3.0.1. Jika ada aset bersama yang telah disimpan, sisa unduhan bisa lebih kecil.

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

## Uji ulang versi 3.0.1

| Pemeriksaan | Hasil | Cakupan |
| --- | --- | --- |
| `npm test` | Lulus | 574 tes tanpa ada yang dilewati. Model 315 misi Main bebas mencakup 140 di `rute.test.mjs`, 140 di `target.test.mjs` dan 35 di `misi.test.mjs`. |
| `npm run test:jalur` | Lulus | Hasil benar disusul percobaan keliru perlu dikoreksi. Tanda dan peta menjaga mode polos. Jurnal E01 dan Laut terbuka pertama kali tanpa jaringan. Profil 3.0.0 memakai ulang audio dan menerima model serta daftar paket baru. |
| `npm run test:offline` | Lulus | Paket E01 berisi 42 MP3. Uji mencakup hemat data, jaringan putus, melanjutkan unduhan dan main luring. |
| Konvoi F6 | Lulus | Pindahkan satu peti ke depan, pilih pengemudi yang sama dua kali dan ulangi pemindahan. Total tetap tiga. Dengan sela dua meter, kenaikan dari 2 ke 4 m/s ditolak. Ulangi pada sela lima meter dan kenaikan diterima. |
| Sentuhan iPhone dan Android, DualShock 4 serta DualSense fisik di F4, F5 dan F6 | Belum diuji | Catat model perangkat, OS, browser, sambungan, pemetaan, nomor varian, hasil dan pemulihan di setiap perjalanan. |
| Anak prabaca, guru sains, penelaah agama dan pendengar bahasa Arab | Belum diuji | Telaah per kegiatan dan per rujukan. Simpan catatan tanpa identitas anak. |

Pada pemeriksaan 3.0.0, `npm run test:arena` lulus untuk delapan game, dua misi per game pada empat ukuran, beserta eksperimen. `npm run test:3d` lulus termasuk 35 misi Pulau Kubus luring di lebar 320 dan 1366 piksel. `npm run test:neraca` lulus untuk Buat 5 dan Dua Piring.

Pada `npm run bench:3d` di Chrome macOS, kanvas Pulau Kubus 868 × 690 dengan 48 kubus menghasilkan 73 sampel putaran dan 20 ketukan. P95 interval pengiriman gambar tercatat 17 ms, p95 waktu penanganan ketukan 0,8 ms dan p95 dari masukan hingga pengiriman gambar 15,7 ms. Pengukuran tersebut berakhir sebelum GPU dan layar menyelesaikan tampilan. Target perangkat fisik masih perlu diukur terpisah.

## Pemeriksaan yang masih terbuka

Lakukan pengukuran dingin dan hangat di HP fisik, ukur p95 gambar dan respons sentuh serta penggunaan memori. Ulangi dengan DualShock 4 dan DualSense fisik. Lakukan uji prabaca dengan pendamping. Audit ilustrasi cetak seluruh edisi sebelumnya masih terbuka. [Matriks IPA](../ipa.md) serta [rujukan dan status pemeriksaan agama](../tauhid.md) menandai bagian yang menunggu guru sains dan penelaah agama. Belum ada izin distribusi ulang tilawah. Tidak ada tilawah sintetis atau rekaman terjemahan lama di aplikasi.
