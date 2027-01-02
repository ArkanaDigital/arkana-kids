# Pemeriksaan Arkana Kids 3.10.0

Diuji pada 2 Januari 2027 di Chromium Linux dengan profil sementara. Seluruh 672 tes otomatis lulus. Uji browser untuk 3.10: keempat belas Lab Kila, Peta, bilah muat, jalur, halaman, latihan, pemulihan tanpa jaringan, serta satu atau dua contoh dari Ruang, IPA lanjutan, kisah, cerita dan Bahasa. Uji browser untuk 3.9: tujuh game Ibadah & Akidah, semua game Tauhid dan kisah, Peta, Tilawah, jalur, halaman dan pembaruan dari 3.8.0. Uji browser untuk 3.8: tujuh game IPA lanjutan, ke-28 percobaan dan tujuh cerita Bengkel Kila di tempat barunya, geseran semua alatnya, tujuh game Ruang & Bentuk, Peta, bilah muat, game Tauhid dan kisah, bonus, cerita, Bahasa, game akhir kelas, main bebas, tiga episode contoh, dan pemulihan tanpa jaringan. Bagian lain di bawah ini berasal dari 3.5.0 dan sebelumnya. Untuk mengulangi alur di browser, siapkan [lingkungan pengujian](../../README.md). `FINAL_GPU=metal npm run test:final` terakhir dijalankan pada 3.4.0. Bukti per bagian berikut membedakan hasil simulasi dari pengujian perangkat dan telaah manusia.

- [Lab Kila](../lab-kila.md) dimainkan sampai selesai dengan `npm run test:coba` pada 320 × 568, 390 × 844, 844 × 390 dan 1366 × 768. Skrip memakai sentuhan sungguhan: menekan, menahan, menggeser tuas dan benda, membatalkan satu sentuhan di tengah jalan, lalu membuka setiap benda beserta kaca pembesarnya. Ia juga memeriksa bahwa tidak ada tombol atau teks yang menutupi benda dan tujuannya. X0, X5 dan Y0 juga disimpan, jaringan diputus, lalu dimainkan sampai selesai. Profil 3.9.0 yang sudah menyimpan I1, N3, L1 dan S2-F diperbarui lalu dibuka tanpa jaringan. Jumlah perintah gambar 20–167 dan segitiganya 22–206 ribu, paling berat Jantung Pompa. **Suara narasinya belum direkam**, jadi kalimatnya baru tampil sebagai teks. Belum dicoba di HP sungguhan.
- [Ibadah & Akidah](../ibadah.md) dimainkan sampai Tanda dengan `node qa/kisah.mjs I` pada 320 × 568, 390 × 844, 844 × 390 dan 1366 × 768. Skrip mencoba jawaban dan urutan yang keliru, keluar di tengah lalu melanjutkan di babak yang sama. Ketujuhnya juga disimpan, jaringan diputus, lalu dimainkan sampai tamat. Posisi salat robot diperiksa dari dua sudut: tujuh anggota sujud menyentuh lantai, tangan kanan di atas tangan kiri, salam ke kanan lebih dulu. Ke-263 klipnya didengarkan ulang oleh Whisper. Isinya belum ditelaah ustaz.
- Pembaruan langsung dari 3.6.3 diperiksa di Chrome macOS: kisah N3, A0 dan H3, meja S0-B dan S5-E serta T0 disimpan di 3.6.3, versinya diperbarui, server dimatikan, lalu semuanya tetap terbuka.
- [IPA lanjutan](../ipa-lanjutan.md) dimainkan sampai tamat dengan `node qa/karya.mjs L` pada 320 × 568, 390 × 844, 844 × 390 dan 1366 × 768 dengan geser, lalu pada 844 × 390 dengan ketuk, termasuk jawaban keliru dan keluar di tengah. Ketujuhnya juga disimpan, jaringan diputus, lalu dimainkan sampai tamat. Ke-196 klipnya didengarkan ulang oleh Whisper dan cocok dengan naskah.
- Tempat baru meja IPA dan benda yang terangkat saat dipegang dibandingkan gambarnya sebelum dan sesudah. Jumlah perintah gambar dan segitiganya setara dengan 3.7.0. Profil 3.7.0 yang sudah menyimpan S0-F dan S5-E diperbarui lalu dibuka tanpa jaringan. Belum dicoba di HP sungguhan.
- [Ruang & Bentuk](../ruang.md) dimainkan sampai tamat dengan `npm run test:karya` pada 320 × 568, 390 × 844, 844 × 390 dan 1366 × 768 dengan geser, lalu pada 390 × 844 dengan ketuk. Skrip mencoba jawaban keliru dulu, keluar di tengah lalu melanjutkan. R0 juga disimpan, jaringan diputus, lalu dimainkan sampai tamat. Ke-191 klipnya didengarkan ulang oleh Whisper dan cocok dengan naskah. Belum dicoba di HP sungguhan.
- [Peta Kila](../peta.md) diperiksa dengan `npm run test:peta` pada 320 × 568, 390 × 844, 844 × 390 dan 1366 × 768. Yang diuji: tujuh pulau terlihat tanpa gulir dan tanpa tumpang tindih, sasaran pulau minimal 64 px, lampu baru menyala satu kali, gembok menunjukkan jalan keluar, pulau sampai permainan terbuka, jumlah tiap saringan, pemakaian tanpa jaringan, serta pembaruan dari 3.5.0. Belum dicoba di HP sungguhan.
- [Bilah muat](../muat.md) diperiksa dengan `npm run test:muat` di jaringan lambat (150 ms, 200 KB/detik): maju mengikuti berkas, tidak pernah mundur, tidak berkedip kalau isinya cepat terbuka, dan menawarkan Coba lagi kalau unduhan pertama putus. Pada 3.6.3 bilah di tempat meja 3D IPA dan bengkel diperiksa pada 320 × 568, 568 × 320, 390 × 844 dan 1366 × 768: tidak tertutup teks suara atau kartu, hilang saat mejanya tampil, dan hilang juga kalau mejanya gagal diunduh. Seluruh 656 tes otomatis lulus lagi pada 1 Januari 2027 di Chrome macOS.
- Uji 3D Pulau Kubus (`node qa/three.mjs`) sekarang menunggu papan diam sebelum menghitung perintah gambar per putaran. Sebelumnya animasi selesai ikut terhitung di mesin lambat, juga pada 3.5.0. Hasilnya 39 perintah gambar, batasnya 260.
- [Matematika dan Arena](matematika.md) mencakup 315 misi, 42 episode dengan dua penyelesaian tiap episode, pemulihan, pengukuran 60 detik dan pembandingan gambar.
- [IPA](ipa.md) mencakup 28 kegiatan, 42 alat dan perjalanan dari lembar pertama ke permainan akhir, Jurnal dan Main lagi pada tiga kelas. Ukuran paket luring F4, F5 dan F6 berturut-turut 3.298.840, 3.487.178 dan 3.851.845 byte. Sebagian berkas digunakan bersama.
- [Tauhid dan sumber](tauhid.md) mencakup paket telaah lokal untuk 153 entri dan [naskah 14 kisah](../kisah-tauhid.md). [Tilawah](../../audio/tilawah.md) mencakup 89 rekaman. Pemasangan awal tidak meminta seluruh MP3. Pilih **Simpan offline** di [Tilawah](https://kids.arkana.app/#/tilawah), tunggu **Siap tanpa internet**, matikan jaringan, muat ulang, dengarkan Al-Ikhlas lalu pilih bacaan lain.
- Simulasi peningkatan versi 3.0.1 mempertahankan MP3 kegiatan, memperbarui kode jalur, mesin 3D dan daftar berkas. Buka kembali unduhan lama saat terhubung dan pilih **Simpan offline** jika bacaan barunya belum tersimpan. Unduhan E01 lengkap kini berisi 43 MP3. Perjalanan luring bergantian S6-F, T6 (Bengkel Kila) dan E42 mempertahankan ketiga catatan secara terpisah.
- Tujuh game Tauhid dan 14 kisah dimainkan sampai Tanda dengan `npm run test:kisah`. Skrip mengetuk dan menggeser dengan sentuhan sungguhan, memastikan benda yang diminta terlihat dan jawaban keliru tidak meloloskan. Ukuran layarnya 390 × 844, 844 × 390 dan 320 × 568, misalnya `LAYAR=844x390 node qa/kisah.mjs N3 H3`. Dengan `LURING=1`, A0, N4 dan H3 disimpan dari lembar, jaringan diputus, halaman dimuat ulang, lalu dimainkan sampai selesai. Suara narasinya dimatikan supaya cepat. Dengan suara menyala, pemutarannya diperiksa terpisah: kalimat cerita harus terputar berurutan, tanpa dua suara bersamaan.
- [Bonus, cerita dan Bahasa](../bonus.md) diperiksa dengan `npm run test:bonus` memakai WebGL perangkat lunak dan penunjuk yang digeser. Yang diuji: pita kado sampai kunci dan pintu, tujuh permainan sampai penutup, 24 cerita sampai tamat dengan pergantian suara Indonesia dan Inggris, 14 kegiatan Bahasa di kedua setnya, tulisan gerbong di 320 × 568 dan 844 × 390, serta pembukaan ulang tanpa jaringan. Jalankan per bagian supaya tiap perintah selesai dalam dua menit, misalnya `node qa/bonus.mjs kado permainan` atau `node qa/bonus.mjs cerita:C01,C02`. Rekaman bonus dicocokkan dengan transkrip mesin, belum didengarkan satu per satu oleh orang.

## Lembar uji HP dan stik fisik

Mulai dari [pengukuran E01](https://kids.arkana.app/?ukur=1#/petualangan/0/1). Pilih **Ukur → Mulai 60 dtk**, mainkan secara aktif, lalu **Salin**. Ulangi setelah muat ulang. Lihat [metode dan batas pengukuran](matematika.md). Pakai profil uji tersendiri agar progres anak tetap aman.

Empat kegiatan IPA pada jenjang yang sama membuka permainan akhir. Untuk tiap kolom, coba dari menu sampai penutup, buka Jurnal dan main ulang. Tabel ini masih kosong. Salin satu tabel per perangkat. Catat model, versi OS dan browser, jenis sambungan, pemetaan, varian, hasil, kendala dan langkah pemulihan. Jangan sertakan identitas atau jawaban anak.

| Kegiatan kelas dan permainan | Sentuh | DualShock 4 | DualSense |
| --- | --- | --- | --- |
| [Kelas 4](https://kids.arkana.app/?ukur=1#/ipa/4) · [Observatorium](https://kids.arkana.app/?ukur=1#/jelajah/F4) | — | — | — |
| [Kelas 5](https://kids.arkana.app/?ukur=1#/ipa/5) · [Menara Air](https://kids.arkana.app/?ukur=1#/jelajah/F5) | — | — | — |
| [Kelas 6](https://kids.arkana.app/?ukur=1#/ipa/6) · [Konvoi](https://kids.arkana.app/?ukur=1#/jelajah/F6) | — | — | — |

Uji terpisah saat stik dilepas, sambungkan kembali atau lanjutkan dengan sentuhan. Putar layar, pindah aplikasi dan kembali. Pastikan suara berhenti saat tidak aktif dan tidak bertumpuk saat kembali. Coba juga tanpa jaringan sesudah mengunduh paket. Cek hasil, pinjaman alat dan jurnal setelah muat ulang.

## Pemulihan versi

Untuk mematikan pengukur, hapus `?ukur=1` dan muat ulang. Untuk beralih dari tampilan 3D yang bermasalah, gunakan pilihan pemulihan atau tampilan peta jika tersedia. Jika rilis harus dikembalikan, aktifkan kembali kontainer dan penunjuk rilis sebelumnya (`fc3c84e` untuk 3.0.1), periksa versi publik `sw.js` dan buka ulang aplikasi saat daring. Uji satu profil lama dan satu profil baru. Pertahankan penyimpanan lokal. Aset luring khusus versi baru mungkin perlu diunduh ulang saat kembali ke versi lebih lama.

---

# Arsip pemeriksaan 3.0 dan 3.0.1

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
| `node qa/lab-offline.mjs` dan `node qa/bengkel-offline.mjs` | Audio MP3 dan pemulihan luring S0-F serta T0 lulus. |
| `node qa/bengkel.mjs` | T0–T6, dua akhir T6, tumpahan air, mode polos, RTL, jurnal lama dan pemulihan progres lulus. |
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

Lakukan pengukuran dingin dan hangat di HP fisik, ukur p95 gambar dan respons sentuh serta penggunaan memori. Ulangi dengan DualShock 4 dan DualSense fisik. Lakukan uji prabaca dengan pendamping. Audit ilustrasi cetak seluruh edisi sebelumnya masih terbuka. [Matriks IPA](../ipa.md) serta [rujukan dan status pemeriksaan agama](../tauhid.md) menandai bagian yang menunggu guru sains dan penelaah agama. Dasar penggunaan rekaman MP3Quran untuk versi 3.1.0 tercantum di [catatan tilawah](../../audio/tilawah.md). Pemeriksaan dengar dan persetujuan naskah masih terbuka.
