# Uji penalaran IPA dan tiga final

Hasil teknis untuk [#25](https://github.com/ArkanaDigital/arkana-kids/issues/25) dan [#41](https://github.com/ArkanaDigital/arkana-kids/issues/41). Dasar uji `fc3c84e` beserta perubahan lab dan uji yang menyertai catatan ini. Lingkungan lokal memakai Node 25.6.0 dan Google Chrome 159.0.8154.113 di macOS. Semua profil dan catatan pengujian sintetis.

## Cara mengulang

Jalankan dari akar repo dengan Playwright tersedia untuk Node. Bila perlu, arahkan `CHROMIUM_PATH` ke biner Chrome. Tiap skrip browser membuka server lokal dan profil sementara sendiri.

| Perintah | Hasil |
| --- | --- |
| `node --test tests/lab*.test.mjs tests/final*.test.mjs` | Lulus 94/94. Meliputi 42 alat dengan nilai acuan tersendiri, 28 kegiatan dengan tiga varian, pemulihan dan 12 skenario panel final. |
| `node qa/lab.mjs` | Lulus 28/28 hingga Tanda. Simulasi sentuh 390 × 824, tanpa suara, 158 langkah. Petunjuk dicoba pada langkah pertama tiap kegiatan. Tidak ada yang otomatis diselesaikan. |
| `node qa/lab-offline.mjs` | Lulus. Di 320 × 720 unduh S0-F, putus jaringan, putar narasi lokal, lewati dialog, ubah mode polos, muat ulang dan selesaikan jalur pendek. |
| `node qa/lab-lintas.mjs` | Lulus. Unduh S6-F, T6 dan E42. Matikan jaringan. Masuk bergantian dua kali dengan muat ulang. Uji rem 0,5 dan 2 m bertahan lalu bertambah 4 m. Peta pinjaman tetap di IPA, F5 belum dimainkan. Izin dan titipan T6 berakhir A. E42 lanjut pada dialog kedua di tikungan, koleksi lama tetap E01. Hanya akses E42 dan koleksi E01 yang disiapkan sebelumnya. |
| `node qa/lab-stik.mjs` | Lulus. Simulasi Gamepad API standar. Dari Petunjuk S4-F, arah bawah melewati isi buku yang tertutup. Buka buku agar tautannya bisa difokuskan, tutup lagi dan kembali menguji. Di Tilawah, cek kedua tombol, pilih bacaan dengan arah kiri, kanan atau silang saat daftar aktif, lalu kembali ke Tauhid. |
| `FINAL_GPU=metal node qa/final.mjs sentuh lengkap` | Lulus 3/3. Profil baru tanpa isian awal. Buka lembar pertama tiap kelas lewat URL, selesaikan empat kegiatan di layar, mainkan final sampai Tanda, buka Jurnal, baca lagi dan ulangi. Setelah F4 dan F5 selesai, prisma dan peta tercatat sebagai milik tim di kelas berikutnya. |
| `FINAL_GPU=metal node qa/final.mjs stik lengkap` | Lulus 3/3 dengan aksi stik sintetis standar. Pengujian awal berhenti pada Buku catatan tertutup di S4-F. Setelah isi tersembunyi dilewati oleh navigasi, ketiga kelas berhasil mencapai Jurnal dan main ulang. |
| `node qa/final.mjs sentuh lengkap peta` | Lulus 3/3 tanpa WebGL. Ketiga kelas menghasilkan titipan yang sama dengan mode WebGL. |

Sembilan perjalanan lengkap di atas menggunakan tiga skenario Chrome. Safari iPhone, Chrome Android, DualShock 4 dan DualSense fisik tetap berstatus **belum diuji**.

## Panggung 3D, versi 3.2.0

Diulang 30 Desember 2026 di kontainer Linux tanpa GPU, Node 22.24.0 dan Chromium bawaan Playwright, dengan mutu `kilat`. Kedua puluh delapan lab lewat sentuhan, tujuh cerita Tauhid, unduhan S0-F, S6-F, T0, T6 dan E42, stik sintetis, pemulihan, serta ketiga game akhir dijalankan lagi memakai panggung baru. Tabel di atas adalah hasil sebelum perubahan tampilan. **Laju gambar di HP fisik belum diukur.** Periksa terutama waktu panggung pertama kali muncul dan suhu HP setelah sepuluh menit.

## Geser dengan jari, versi 3.3.0

`node qa/geser.mjs` menyeret tiap benda di meja ke tiap tujuannya dengan sentuhan simulasi, lalu mencocokkan catatan tersimpan dengan aturan kegiatan. Geseran yang terlalu pendek harus mengembalikan benda tanpa mengubah catatan. Di 390 × 844 semua percobaan, kartu urutan dan tahap Tauhid lulus, termasuk saat guru masih berbicara. Di 320 × 568 (`LAYAR=320x568`) semuanya juga lulus setelah gelas tetes S1-K direnggangkan. Di 844 × 390, S0-F, S1-B, S4-F, S6-F, T1 dan T6 lulus. Dua puluh delapan lab, tujuh cerita Tauhid, unduhan, stik sintetis serta F4, F5 dan F6 dijalankan lagi. **Geseran di HP fisik belum diuji.**

## Suara luring S0-F

`qa/lab-offline.mjs` mengikuti URL MP3 dari hasil unduhan ke penyangga suara dan mencatat hanya klip berisi suara yang sudah dimulai oleh Web Audio. Urutan yang teramati pada jalur pendek sampai baris pertama Tanda adalah

`S0-01 S0-02 S0-17 S0-03 S0-04 S0-05 S0-07 S0-07 S0-18 S0-05 S0-06 S0-28 S0-28 S0-08 S0-19 S0-13`

Percobaan salah diikuti koreksi bola, lampu di sisi yang keliru, bantuan tiga tingkat, muat ulang dalam mode polos, putar ulang, lalu pilihan kancing salah dan benar. Dengan jawaban salah, S0-28 mengulang instruksi. S0-19 baru terdengar setelah kancing berhasil dipasang dan pilihan simpan tersedia. Tes ini memeriksa awal klip pada satu skenario. Beberapa klip sengaja dilewati. Cabang audio lain dan penilaian intonasi masih perlu diperiksa tersendiri.

## Hasil per kegiatan

**Lulus** berarti nilai pengamatan cocok dengan acuan, percobaan atau jawaban yang belum memenuhi syarat dapat dikoreksi, dan langkah penerapan dapat diselesaikan. Tes model menolak bukti yang kurang untuk tiap alat. Dalam browser, skrip juga mencoba jawaban penerapan keliru sebelum yang benar, serta urutan terbalik jika hanya satu arah diterima. Kolom bantuan mencatat petunjuk atau cara membandingkan bukti, bukan hasil wawancara anak.

| ID | Kondisi dan tindakan | Acuan dan hasil aktual | Bantuan dan penerapan baru |
| --- | --- | --- | --- |
| S0-F | Ketuk bola dan kubus di papan sama. Geser lampu. | Lulus. Bola mengenai bel. Kancing terlihat dengan lampu di kanan. | Ikuti riak. Saat arah papan dibalik, bola di papan curam lebih dahulu. Kubus bergerak di alas licin. |
| S0-B | Sejajarkan dua pita. Tukar posisi kartu. | Lulus. Panjang 4 dan 7 cm. | Ikuti garis awal. Pita hari ini tetap lebih panjang. |
| S0-K | Teteskan air pada kain, lempeng, spons dan baki. | Lulus. Kain basah, spons menyerap, air menggenang di baki. | Cari tetes yang masih tampak. Peras spons di atas gelas. Permainan dua takaran dan tumpahan terpisah di T0. |
| S0-E | Amati jendela pagi dan malam. | Lulus. Pagi terang, malam gelap pada dua contoh. | Cocokkan cahaya untuk menemukan pagi yang berawan. |
| S1-F | Letakkan cangkir di kanan. Coba talang datar lalu miring. | Lulus. Air menggenang lalu masuk cangkir. | Ikuti ujung rendah. Saat cangkir pindah ke kiri, kemiringan juga dibalik. |
| S1-B | Buka empat catatan fungsi bagian tumbuhan. | Lulus. Air melalui akar, batang lalu daun. Bunga berperan dalam perkembangbiakan. | Bedakan menyerap dan menyalurkan. Pilih batang untuk penyaluran. |
| S1-K | Uji tiga tetes pada bahan baru, lalu enam pada sampel baru. | Lulus. Pada kain tiga tetes, luar basah dan isi kering. Enam tetes membasahi isi. | Periksa isi. Saat warna ditukar, lembar kedap menjaga surat tetap kering. Kartu terakhir juga menampilkan enam tetes. |
| S1-E | Bandingkan waktu dan tempat pada dua dermaga. | Lulus. A berawan, hujan lalu terang. Pada pukul 12 B terang. | Periksa tanggal. Minta laporan hari ini. |
| S2-F | Pertahankan dua beban di tengah lalu tambahkan penyangga. | Lulus. Lendutan maksimum 3 → 1 petak. | Hitung dari garis semula. Saat beban di tepi, hasilnya 2 → 1 petak. |
| S2-B | Ubah air dan cahaya bersama, lalu samakan cahaya. | Lulus. Pasangan pertama ditolak. Pada hari 4 berkecambah 0 dan 8 dari 10. | Ubah satu hal. Pada tahap berdaun, jaga kelembapan tetap. Cari tempat teduh dan lembap tanpa genangan. |
| S2-K | Uji kelenturan, pemulihan dan rembesan secara terpisah. | Lulus. Ada bahan lentur yang kedap serta bahan lentur yang merembes. | Jaga susunan atap. Pilih penyangga atau geser pelat sesuai hujan dan terang. |
| S2-E | Tuang empat takar ke tiap contoh tanah. | Lulus. Lolos dan tertinggal masing-masing 3 + 1 atau 1 + 3. | Hitung seluruh air. Pembagian 4 + 0 dikoreksi menjadi 2 + 2. |
| S3-F | Uji klip baja tiga kali per celah, bandingkan aluminium, balik satu kutub. | Lulus. Terangkat 3/3 pada 2 mm dan 0/3 pada 10 mm. U–U menolak, U–S menarik. | Gagal angkat hanya menunjukkan tarikan belum cukup. Ulangi pengukuran jika celah hilang. Pakai tuas untuk aluminium. |
| S3-B | Bandingkan riwayat mobil, benih dan batu. Susun dua siklus. | Lulus. Gerak saja belum cukup. Bukti pertumbuhan ada pada riwayat baru benih. | Putar titik awal siklus tanpa membalik urutannya. Generasi kupu-kupu berikutnya dimulai dari telur. |
| S3-K | Uji baja, aluminium dan batu di celah sama. | Lulus. Dua logam, satu terangkat. Kedua urutan magnet dan ayakan diterima. | Gunakan satu kriteria. Uji respons serpihan baru meskipun mengilap. |
| S3-E | Bandingkan dua batuan dengan 10 mL dan waktu satu menit. | Lulus. Air masuk 4 dan 1 mL. | Periksa waktu yang hilang, ulangi dengan kondisi sama. Kenali tanah dari campurannya. |
| S4-F | Halangi dan pantulkan berkas. Ukur dua tutup pada jarak dan waktu sama. | Lulus. Kedua sensor 6 petak terang. Dari 24 °C, kenaikan 4 dan 2 °C. | Ulangi pasangan beda jarak. Pada jarak jauh kenaikan 2 dan 1 °C. Pilih B. |
| S4-B | Pasangkan fungsi akar dan usus halus. Urutkan pencernaan. | Lulus. Usus halus menyerap sebagian besar zat gizi. | Telusuri salurannya. Ganti label akar dengan penyerapan air dan mineral. |
| S4-K | Nolkan masing-masing wadah. Pindahkan air tanpa tumpah. | Lulus. Air tetap 100 g dan 100 mL, tinggi 5 → 2 cm. | Keluarkan massa wadah. Dalam contoh penggeser, udara terkurung tersisa 60 mL dan tabung terbuka 10 mL. |
| S4-E | Amati tiang tetap pada pukul 08, 12 dan 16. | Lulus. Bayangan 4 petak kanan, 1 kanan, 3 kiri. | Ikuti kaki tiang. Kenali pukul 16 saat label hilang. Ukur ulang bila lokasi atau waktu berubah. |
| S5-F | Uji sakelar, bahan sambungan dan sumbatan. | Lulus. Roda dapat berputar saat debit nol. Pipa bersih dan arus tersambung memberi 1 L per 10 detik. | Periksa sumbatan. Untuk selisih 6 dan 5 L/menit, periksa penyimpanan dan cabang sebelum memutuskan ada kebocoran. |
| S5-B | Bandingkan napas dan denyut tiga kali. | Lulus. Pasangan contoh 18/76, 32/126, 19/80 per menit. Dua perubahan bersamaan perlu bukti tambahan. | Pisahkan fungsi pertukaran dan angkutan. Penyerbukan belum memastikan pembuahan. Susun siklus kupu-kupu. |
| S5-K | Hitung air setara cair di tiga bagian wadah tertutup. Saring dua campuran. | Lulus. Contoh 70 + 20 + 10 dan 70 + 25 + 5 mL. Pasir kasar tertahan, garam terlarut lolos. | Hitung bagian tersembunyi. Urutkan penguapan dan pengembunan. Kejernihan saja belum cukup. |
| S5-E | Putar model Bumi dengan sumber cahaya tetap. | Lulus. B gelap, fajar lalu terang. | Bedakan rotasi dengan orbit. Gunakan jadwal 09.00 meski cerah sejak 07.00. |
| S6-F | Bandingkan dua laju, dua massa, permukaan dan turunan. Uji pegas. | Lulus. Di batu datar 150 kg, 2 → 4 m/s memberi 0,5 → 2 m. Di pasir pada 4 m/s kedua massa memberi 4 m. Di batu menurun 300 kg memberi 8 m. Pegas 2 → 4 N. | Ubah satu variabel. Cocokkan sisa energi 40 dan 20 J. Tandai pengukuran 110 J untuk diulang saat masukan hanya 100 J. |
| S6-B | Bandingkan dua laporan pati dengan air cukup. Amati dua survei. | Lulus. Pati terdeteksi pada contoh terang. Data air kurang tidak tersedia. | Turunnya cahaya 8 → 5 bersama konsumen 12 → 9 masih memerlukan data tentang perpindahan atau habitat. |
| S6-K | Uji baja pada dua kelembapan lalu ubah lapisan saja. | Lulus. Tanpa lapisan, 0 dan 4 dari 6 petak berkarat. Sampel berlapis di tempat lembap 0/6. | Bedakan pemulihan garam dan pembentukan karat. Pilih sampel berlapis untuk kapal. |
| S6-E | Samakan hujan pada dua lereng. Bandingkan prakiraan dari pembacaan 1 lalu 3. | Lulus. Endapan 1 dan 3 g. Dari 3, Tepi menjadi 4 dan Luar tetap 3. | Pisahkan sensor saat ini dari prakiraan. Dengan 40 energi awal, Tepi A tersisa 10 dan Luar C 8. Pilih Luar agar memenuhi batas 3. |

## Uji aksi dan keputusan di final

Di `tests/final-ipa.test.mjs`, tiap tindakan memanggil tombol atau kontrol yang ditawarkan panel permainan. Perjalanan antarpos disimulasikan. Khusus F4, tes memasukkan kondisi gagal setelah suhu melewati batas. Khusus F6, tes memasukkan dampak satu lintasan Tepi yang pelan. Pengujian gerak utuh lewat browser dicatat terpisah. Untuk 12 skenario yang sampai ke tujuan, **Lewati renungan** dan **Buka Tanda → Lanjut** menghasilkan keadaan akhir sama.

| ID | Kegagalan, koreksi dan hasil |
| --- | --- |
| F4 | Lulus ketiga varian. Salah arah tidak menghasilkan pembacaan. Beda jarak ditolak meski kedua tutup berakhir 24 °C. Dengan tutup berbintik, dua ruas panas memberi 20 → 23 → 26 °C. Satu ruas panas berikutnya mencapai 29 °C. Kembali ke pondok memulihkan 26 °C. Dinginkan sekali ke 24 °C dan ganti tutup beralur. Dua ruas berikutnya 26 → 28 °C diterima. |
| F4 optik | Lulus dari Timur dan Utara. Sinar mengenai sekat saat penghalang berada di lintasan pantulan. Uji ditolak hingga sekat dipindahkan. Kedua lintasan memakai sudut cermin 45°. Kunci cermin dan panggil kapal. |
| F5 | Lulus empat rencana dari #39. Varian 0 memberi sisa tangki atas 10, 8, 5, 0 L atau 10, 6, 5, 0 L. Giliran hilir 1, 3, 2, 2 gagal walau total 8 L. Kembali ke giliran pertama lalu beri 2 L setiap menit. Varian 1 dengan rencana bergantian lama meluap 2 L dan kurang 2 L di A. Setelah koreksi, A dan B mencapai 6 L pada ketiga varian. Hujan kumulatif tetap 6 L saat keadaan dimuat ulang menjelang keputusan ketiga. |
| F5 alat | Lulus. Salah posisi gelang tetap menampung 1 L. Perbaikan memberi 6 L masuk dan kembali. Neraca tertutup tanpa uap ditolak. Plastik tidak mengalirkan arus. Pada varian tersumbat, ganti sambungan lalu singkirkan kerikil untuk memulihkan debit. |
| F6 | Lulus. Mengubah dua hal sekaligus tidak menghasilkan pasangan bukti. Lengkapi pasangan permukaan, beban dan kemiringan lalu pilih bukti. Sela terlalu pendek ditolak. Varian 0 Tepi A dan B menyisakan 10 dan 6. Di Luar, B diproyeksikan 2 dan ditolak tanpa mengurangi 26 energi di suar. Ganti ke C, pasang kabel dan turunkan laju. Uji rem ulang, pulang dengan tiga peti, tiga pelat aktif dan sisa 8. |
| F6 batas | Lulus. Luar C menyisakan 6 pada varian 1. Varian 2 dimulai dengan 42 energi dan indeks 3. Saat Tepi dipilih, panel memperingatkan risiko sebelum keberangkatan. Pindah ke Luar, gunakan bantuan C dan pulang dengan sisa 10. |
| F6 langsung | Lulus di `node qa/final.mjs sentuh 6 peta`. Empat kegiatan kelas 6 disiapkan sebagai prasyarat. Tanpa F5, peta dipinjam. Status akhir menampilkan pengembalian. Tiga cap tersimpan dan main ulang masuk varian 1. |

## Batas telaah

- Pemetaan sumber, prasyarat dan miskonsepsi ada di [panduan IPA](../ipa.md). Angka di sini adalah parameter dan observasi dunia permainan. Model rem menghitung jarak sejak pengereman aktif. Model air menggunakan volume setara cair untuk membandingkan fase. Diagram bayangan khusus satu tempat dan satu hari.
- **Belum diuji oleh guru sains.** Minta guru memeriksa sesuai jenjang, terutama kesesuaian kalimat dengan gambar, kecukupan kontrol, penjelasan alternatif, perbedaan pengamatan dengan dugaan, serta apakah anak mampu menerapkan hasil pada kasus baru. Catat ID, varian, revisi, keputusan dan koreksi tanpa mengambil rekaman atau jawaban pribadi anak.
- **Di luar cakupan bukti ini** adalah uji dengan anak, pengesahan materi agama, penilaian bacaan, layar sentuh ponsel fisik dan stik fisik. Simulasi input, dialog yang diminta model dan pemutaran MP3 adalah pengukuran terpisah. Lihat [catatan uji perangkat dan pemulihan](README.md).
