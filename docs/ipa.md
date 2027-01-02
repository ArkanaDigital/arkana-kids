# Tiga Ketukan di Teluk Pulang

Buka [peta IPA](https://kids.arkana.app/#/ipa), pilih jenjang, lalu ketuk sebuah kegiatan. Tombol **Lembar & unduhan** membuka lembar cetak dengan kode dan QR. Di kegiatan, buka **Buku catatan** untuk membandingkan hasil. Bagian **Untuk pendamping** berisi contoh temuan, batas model, kegiatan rumah dan rujukan. Anak boleh mulai pada jenjang mana pun.

Ada 28 kegiatan mandiri dengan empat jenis ID. F mencakup fisika terapan, B biologi, K bahan dan kimia, E Bumi dan antariksa. Pada `S0-F`, pendamping dapat memilih **Simpan** setelah kancing terpasang. **Coba lagi** melanjutkan ke papan dengan dua kemiringan. Kemajuan IPA, Tauhid dan Matematika terpisah.

**Bengkel Kila** berisi tujuh cerita T0–T6 yang dulu berada di jalur Tauhid: menuang air, menyusun lentera, membaca kompas dan mengantar peti. Letaknya di bawah empat kegiatan IPA pada tiap jenjang. Catatan lama anak tetap terbaca. [Dalil dan rujukannya](tauhid.md) tidak berubah.

**[Lab Kila](lab-kila.md)** berisi dua percobaan bebas di tiap jenjang, misalnya gerhana, magnet dan gunung api. Anak memencet tombol, menggeser benda, lalu mendekati tiap bagian dengan kaca pembesar. Letaknya di atas empat kegiatan IPA. Lab ini tidak menjadi syarat game akhir kelas.

## Panggung 3D

Ke-28 kegiatan dimainkan di meja kayu, memakai [mesin 3D](petualangan-3d.md) yang sama dengan Matematika. Tempatnya mengikuti pelajaran: bengkel dermaga untuk fisika, rumah kaca untuk biologi, dapur percobaan untuk bahan dan pelataran bintang untuk Bumi dan antariksa. Alasnya kuning, hijau, ungu dan biru. Kila dan Tera berdiri di samping meja. Di tiap percobaan dan urutan kartu, anak menggeser bendanya dengan jari, misalnya memindahkan lampu ke kanan peti. Benda yang dipegang terangkat dan berbayang di bawahnya, dan kedua tokoh menoleh ke sana. Benda yang dilepas di luar tempatnya kembali sendiri. Tombol di kartu tetap ada dan menjalankan langkah yang sama.

- [panggung.mjs](../web/jalur/panggung.mjs) membuat meja, kamera dan tokoh. [layar.mjs](../web/jalur/layar.mjs) memasangnya di halaman.
- [tempat.mjs](../web/jalur/tempat.mjs) membangun keempat tempat dan teluk di kejauhan.
- [alat-ipa.mjs](../web/jalur/alat-ipa.mjs) berisi satu fungsi bangun untuk tiap alat. Keadaan alat tetap berasal dari `lab-data.mjs`.
- Benda yang bisa digeser didaftarkan dengan `K.geser`, `K.ambil` atau `K.cadang`. Melepasnya di tempat tujuan menekan tombol yang sudah ada, jadi aturan, suara dan catatan tidak punya jalur kedua. Setelah mengubahnya, jalankan `node qa/geser.mjs S4` atau `LAYAR=320x568 node qa/geser.mjs S4`.
- Tanpa WebGL2, atau bila WebGL terputus, kegiatan kembali ke gambar datar.
- Setelah mengubah alat, jalankan `npm run potret:jalur` untuk memperbarui gambar kartu di peta, lalu `npm run build:offline`. Perintah potret menerima ID, misalnya `npm run potret:jalur -- S4-F T2`.

## Dasar penyusunan

| Kode | Sumber primer dan cara menggunakannya |
| --- | --- |
| NEL | [Singapore Nurturing Early Learners, Discovery of the World, 29 Mei 2025](https://nel.moe.edu.sg/la/discovery-of-the-world/overview/), bagian *Learning goals*. Tujuan 1 mengajak bertanya, tujuan 2 mengembangkan pengamatan dan perbandingan, tujuan 3 menumbuhkan tanggung jawab pada lingkungan. Kegiatan awal memakai benda yang bisa ditunjuk. [Cambridge Early Years to Primary, hlm. 1–5](https://www.cambridgeinternational.org/Images/729772-cambridge-early-years-to-primary-transition-support-document.pdf) membantu transisi ke kegiatan lebih terstruktur. |
| P3–P6 | [Singapore MOE, Primary Science 2023, pembaruan Mei 2024, Tabel 2, hlm. 21](https://www.moe.gov.sg/-/media/files/primary/syllabus/primary-science-syllabus-2023_may24.pdf#page=22). Kolom P3 sampai P6 memberi urutan topik jalur standar. Materi yang digarisbawahi dalam tabel memiliki ketentuan berbeda untuk Foundation. Pemetaan ini tidak menyatakan cakupan Foundation. |
| 0097 | [Cambridge Primary Science, bagian “How is the programme taught?”](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/science/). Keempat bidang isi di atas dipadukan dengan praktik penyelidikan serta penggunaan sains dalam konteks sehari-hari. Kode S0–S6 adalah urutan Arkana. |
| Y1–Y5 | [England, Science programmes of study, 6 Mei 2015](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study/national-curriculum-in-england-science-programmes-of-study). Y menunjuk *Year*. Bagian topik per tahun tercantum di matriks. *Working scientifically* pada Key Stages 1 dan 2 membantu menyusun perkembangan keterampilan. |
| ETS | [NGSS 3–5 ETS1-3, Engineering Design](https://www.nextgenscience.org/pe/3-5-ets1-3-engineering-design). Di kelas 3–5 anak mengendalikan variabel, memilih pengulangan, menemukan titik gagal dan menguji perbaikan. Penerapan lanjut di kelas 6 merupakan pilihan desain Arkana. |

Angka, jalan cerita, gambar, data dan kasus transfer dibuat untuk permainan. Sumber memberi arah konsep dan keterampilan. Pemetaan ini tidak mengklaim kesetaraan atau akreditasi.

## Urutan keterampilan

Prasyarat di bawah adalah contoh yang dapat diperagakan pendamping ketika anak langsung masuk. Tidak ada persyaratan nilai atau kelulusan kelas sebelumnya. Setiap baris berlaku untuk keempat ID pada jenjang itu.

| Jenjang | Bekal awal | Sikap ilmiah dan adaptasi Arkana |
| --- | --- | --- |
| S0 • PAUD/TK | Meniru ketukan pada benda | Menunjuk dua kejadian. Pita memperlihatkan perubahan tinggi tanpa membaca atau menggambar tanaman. |
| S1 • Kelas 1 | Menyejajarkan dua pita | Membedakan yang dilihat dan yang diduga. Talang menghubungkan air di baki dengan pelindung surat. |
| S2 • Kelas 2 | Membandingkan dua keadaan | Menyamakan satu kondisi. Aliran melalui tanah dikenalkan sebelum membandingkan batuan di S3. |
| S3 • Kelas 3 | Mengubah satu hal | Memilih kriteria dan mengulang. Ayakan Y5 dimajukan agar pemilah menangani tiga jenis bahan. |
| S4 • Kelas 4 | Membaca dua ukuran dari awal sama | Memilih alat yang sesuai dan membaca perubahan. Bayangan Y3 menghubungkan cahaya P4 dan rotasi di S5. |
| S5 • Kelas 5 | Menelusuri satu jalur | Mencari dua penyebab gejala yang sama. Sirkulasi mengikuti P5. Rotasi mengantar ke jam stasiun. |
| S6 • Kelas 6 | Memisahkan pengamatan dari perkiraan | Memeriksa data janggal, batas model dan sebab lain. Karat Y5 dipindah sesudah larutan agar anak dapat membedakan perubahan. |

## Matriks kegiatan dan bukti

Kolom dugaan keliru memuat gagasan yang perlu diuji. Hasil numerik hanya berlaku pada model permainan. Semua baris memakai kerangka 0097. Keputusan pada kolom terakhir menjadi pengantar Tanda dan pembicaraan bersama pendamping.

| ID | Sumber dan tujuan | Dugaan keliru | Percobaan dan bukti keberhasilan | Penerapan baru dan amanah |
| --- | --- | --- | --- | --- |
| S0-F | NEL 1–2 • Mencocokkan gerak dan bunyi | Kubus selalu diam | Lepas bola dan kubus. Tunjuk bola yang mengenai bel, pindahkan lampu sampai kancing terlihat. | Kunci koper. Coba papan lebih curam dan tunjuk kubus yang meluncur pada alas licin. |
| S0-B | NEL 2 • Membandingkan panjang dari garis awal | Pita di sisi tertentu selalu lebih panjang | Ketuk dua pita tinggi pada dua pagi. Tunjuk ujung yang lebih tinggi. | Simpan pita panjang meski sisinya berpindah. Ukuran bertambah saja belum membuktikan kehidupan. |
| S0-K | NEL 2–3 • Menemukan kembali air | Air yang meresap hilang | Teteskan air pada kain dan lempeng. Coba spons dan baki lalu tunjuk genangan. | Keringkan meja dan peras spons di atas gelas agar air tertampung. |
| S0-E | NEL 1–2 • Mengenali waktu pengamatan | Langit redup pasti malam | Buka dua jendela di tempat sama. Pasangkan langit gelap dengan waktu malam. | Arsipkan pagi mendung dengan tanda waktunya. |
| S1-F | Y1 Everyday materials • Mengarahkan aliran pada alas kedap | Tetes selalu masuk cangkir terdekat | Bandingkan talang datar dengan talang miring ke kanan. Amati air masuk cangkir. | Pindahkan cangkir ke kiri dan balik talang agar surat tetap kering. |
| S1-B | Y1 Plants • Menghubungkan bagian dengan fungsi | Akar dan batang bertugas sama | Putar empat kartu. Urutkan akar, batang dan daun menurut aliran air. | Kenali bunga dan temukan lagi fungsi batang pada susunan baru agar catatan kembali lengkap. |
| S1-K | Y1 Everyday materials • Membedakan bagian luar dan isi | Kain basah berarti surat basah | Bandingkan tiga pembungkus pada tiga tetes. Kain basah, isi masih kering. | Ulangi pada enam tetes dengan sampel kering. Pilih lembar kedap walau warnanya ditukar. |
| S1-E | Y1 Seasonal changes • Membandingkan tempat dan waktu | Hujan terjadi serentak di semua tempat | Urutkan laporan pagi, siang dan sore. Pada siang yang sama dua dermaga berbeda cuaca. | Minta laporan hari ini dan bawa pelindung. |
| S2-F | Y2 Uses of everyday materials • Mengukur lendutan | Cukup mengganti seluruh atap | Uji dua beban di tengah. Penyangga mengubah lendutan maksimum dari 3 ke 1 petak. | Uji ulang dengan beban di tepi dan pilih susunan untuk melindungi baki. |
| S2-B | Y2 Plants serta Living things and their habitats • Memisahkan perkecambahan dan pertumbuhan | Benih yang belum berkecambah pasti mati | Samakan cahaya. Hari 4 menunjukkan 8 dari 10 di baki lembap, 0 di baki kering. Uji cahaya pada tahap berdaun dengan air sama. | Urutkan label berdasarkan riwayat kehidupan. Pulihkan tiga alamat menurut kebutuhan air, ruang dan perlindungan. |
| S2-K | Y2 Uses of everyday materials • Memilih sifat untuk tiap fungsi | Lentur pasti rembes | Bandingkan hasil tekuk, pemulihan bentuk dan kedap air tiga lembar. | Jaga baki saat hujan dan terang dengan lembar bening yang disangga atau pelat yang dapat digeser. |
| S2-E | Y2 Living things and their habitats, Y3 Rocks • Melacak air yang tertinggal | Seluruh sisa air terserap | Dari 4 takar, 3 melewati pasir dan 1 melewati tanah liat. Temukan genangan. | Bagi empat takar tampungan lain bagi dua baki. Setiap tambahan ke A mengurangi bagian B. |
| S3-F | P3 magnet, Y3 Forces and magnets, ETS • Menguji bahan dan celah | Semua logam terangkat | Ulang tiga kali. Baja terangkat pada 2 mm, tertinggal pada 10 mm. Uji aluminium pada 2 mm. Balik magnet kedua untuk melihat tarik dan tolak. | Ulangi laporan tanpa jarak. Atur rel dan geser pengganjal aluminium dengan tuas. |
| S3-B | P3 klasifikasi dan siklus hidup • Memilih bukti kehidupan | Semua yang bergerak hidup | Bandingkan riwayat mainan, benih dan batu. Minta bukti pertumbuhan. Susun dua siklus, titik awal bebas. | Tentukan tahap telur pada generasi baru dan simpan laporan yang belum lengkap. |
| S3-K | P3 keragaman bahan, Y5 Properties and changes of materials, ETS • Memisahkan campuran | Kelompok logam sama dengan kelompok yang terangkat | Kelompokkan menurut satu ciri. Pakai magnet dan ayakan dalam kedua urutan. Klip, kerikil dan pasir masuk wadah berbeda. | Uji sifat serpihan baru sebelum mengembalikannya. |
| S3-E | Y3 Rocks • Membandingkan air yang masuk | Kilap menentukan daya serap | Pada volume, air awal dan waktu sama, urutkan 1 dan 4 mL yang masuk. | Tunda kesimpulan atas laporan yang waktu ujinya hilang. Kenali tanah dari isi campuran. |
| S4-F | P4 cahaya dan panas, ETS • Menentukan lintasan dan kenaikan suhu | Terang sama berarti suhu sama | Uji berkas tertahan, lurus dan terpantul. Dua sensor menunjukkan 6 petak. Dari 24 °C, A menjadi 28 dan B 26 °C. | Tolak dua pembacaan dengan jarak berbeda. Uji kembali kedua tutup dari jauh sebelum melindungi titipan. |
| S4-B | P4 sistem tumbuhan dan pencernaan • Membedakan bahan yang diserap | Akar menyerap makanan jadi | Telusuri air dari akar ke daun dan makanan dari mulut hingga usus halus. Pasangkan penyerapan zat gizi. | Perbaiki label pasokan agar air dan mineral tidak disebut makanan jadi. |
| S4-K | P4 materi, Y4 States of matter • Memisahkan massa, volume dan tinggi | Permukaan lebih rendah berarti air berkurang | Nolkan kedua wadah kosong, lalu periksa 100 mL dan 100 g pada dua tinggi berbeda. | Tekan tabung terbuka dan tertutup. Catat ruang yang masih ditempati udara. |
| S4-E | P4 cahaya, Y3 Light • Membaca perubahan bayangan | Arah bayangan selalu sama | Tandai tiga waktu dari tiang tetap. Urutkan 1, 3 dan 4 petak. | Pulihkan label waktu dari panjang dan arah. Ukur ulang untuk tempat dan tanggal lain. |
| S5-F | P5 kelistrikan, ETS • Membedakan gangguan listrik dan air | Motor berputar menjamin ada debit | Sambungkan baterai, sakelar dan motor. Bandingkan plastik dan tembaga. Pisahkan arus nol dari pipa tersumbat. Satu liter per 10 detik sama dengan 6 L/menit. | Saat aliran kembali 5 L/menit, periksa simpanan dan cabang sebelum memperbaiki kebocoran. |
| S5-B | P5 sirkulasi, pernapasan dan reproduksi • Menelusuri fungsi | Dua grafik naik bersama membuktikan penyebab | Bandingkan napas dan denyut pada tiga waktu. Bedakan pertukaran gas, angkutan oksigen dan angkutan air. | Urutkan penyerbukan hingga penyebaran biji, lalu bandingkan dengan kupu-kupu. Hindari mencatat pembuahan tanpa bukti. |
| S5-K | P5 air, Y5 Properties and changes of materials • Menyeimbangkan air dalam sistem | Saringan menahan semua zat | Dari 100 mL, temukan 70 di dasar, 20 atau 25 di gelas, 10 atau 5 setara cair di bagian lain. Uji pasir dan garam terlarut secara terpisah. | Uapkan larutan dan embunkan uap di wadah lain. Hindari menganggap hasil jernih aman diminum. |
| S5-E | Y5 Earth and space • Membedakan rotasi dan orbit | Terang berarti jam kirim sudah tiba | Putar model Bumi dan tandai fajar pelabuhan B. Pasangkan pusat orbit Bumi dan Bulan. | Gunakan jam stasiun untuk mengirim jadwal air hilir. |
| S6-F | P6 gaya dan perubahan energi, Y5 Forces • Menentukan batas pengereman | Menggandakan laju sekadar menggandakan jarak rem | Di batu datar pada 150 kg, 2 dan 4 m/s memberi 0,5 dan 2 m. Ubah massa, permukaan dan kemiringan bergantian. Uji pegas terpisah. | Untuk kerja 60 J, cocokkan sisa dari 100 dan 80 J. Pertahankan catatan keluaran 110 J untuk diperiksa ulang. |
| S6-B | P6 fotosintesis dan lingkungan • Mengaitkan bukti dengan kebutuhan cahaya | Mineral sudah merupakan makanan tumbuhan | Bandingkan data pati saat cahaya saja berubah. Urutkan bahan pembentuk gula dan aliran energi dari produsen ke konsumen. | Periksa perpindahan tempat hidup ketika cahaya dan jumlah konsumen turun bersama. |
| S6-K | Y5 Properties and changes of materials • Membedakan larutan dan pembentukan bahan baru | Perubahan warna cukup untuk menyimpulkan reaksi | Bandingkan keping baja pada dua kelembapan, udara dan waktu sama. Bedakan karat dari garam yang diperoleh kembali. | Uji pelapis dengan kedua keping lembap dan pilih perlindungan kapal. |
| S6-E | P6 lingkungan, Y3 Rocks • Menghubungkan limpasan dan endapan | Kekeruhan mengukur populasi | Pada empat takar hujan, bandingkan 1 dan 3 g endapan. Pisahkan pembacaan sensor dari proyeksi. | Bandingkan dua rute dari indeks 1, ulang dari 3. Pilih Luar agar tepian terjaga dan Bak terjemput. |

## Dari meja uji ke tiga final

| Final | Yang dibawa | Yang diuji ulang |
| --- | --- | --- |
| F4 • Penjaga Observatorium | Catatan jalur cahaya, pemilihan alat, suhu dan waktu. | Peti baru bermula pada 20 °C. Pelindung latihan A dan B tidak menentukan tutup final. |
| F5 • Operasi Menara Air | Perbedaan arus dan debit, neraca air, laporan fungsi dan jadwal. | Baca ulang motor dan saluran. Simpan jatah hilir per giliran. |
| F6 • Konvoi Teluk Pulang | Jarak rem, energi, batas data habitat dan indeks kekeruhan. | Uji saat muatan, permukaan dan pembacaan berubah. Gunakan proyeksi hanya sebagai perkiraan. |

Setiap final membutuhkan empat laporan IPA jenjang yang sama. Gunakan meja uji sebagai latihan jika masuk langsung. Perjalanan matematika tidak dipakai sebagai syarat.

### Contoh satu perjalanan S4-F

1. Di [meja observatorium](https://kids.arkana.app/#/jelajah/S4-F), tutup lintasan berkas, pindahkan penghalang, lalu putar reflektor. Periksa tiga pembacaan.
2. Catat dugaan sebelum membuka sensor. Jika anak menebak A, izinkan ia mengubah keputusan sesudah pengukuran. Dugaan awal tetap tersimpan.
3. Bandingkan 24 → 28 °C dan 24 → 26 °C di jarak dan waktu sama. Minta anak menunjukkan kenaikan, lalu pindahkan kedua sumber ke jarak jauh. Saat hanya jarak salah satu yang berubah, ulangi pengujian.
4. Pilih penutup yang lebih kecil kenaikannya. Bukti ada pada pelat. Saat seluruh laporan lengkap, mainkan F4 dengan peti lain. Periksa kedua opsi rute dan solusi yang masih memenuhi batas suhu.
5. Tanda menyoroti segel yang terjaga, amanah menggunakan ilmu dan pertanyaan terbuka tentang pemeriksaan titipan. Rujukan pendamping ada pada [Al-Isra ayat 36](https://quran.com/17/36). Tidak ada skor, rekaman atau penyimpanan jawaban renungan.

### Status telaah dan batas penggunaan

- Seluruh baris, termasuk contoh S4-F, adalah adaptasi Arkana. Telaah guru sains dan penelaah agama belum tercatat. Pendamping perlu membedakan hasil dalam simulasi dengan pengamatan lapangan. Pengulangan identik dalam model deterministik tidak menambah bukti empiris.
- Pengujian anak prabaca bersama pendamping, kelayakan usia, ketepatan penjelasan, rujukan Tanda dan hak rekaman perlu diverifikasi tersendiri. Simulasi peramban tidak menggantikan uji perangkat fisik. Tidak ada penggambaran sosok makhluk hidup dalam bagan.
- [Data dan pertanyaan](../web/jalur/lab-data.mjs), [model](../web/jalur/lab-model.mjs), [instrumen](../web/jalur/lab-art.mjs), [antarmuka](../web/jalur/lab.mjs) dan [rujukan Tanda](../web/jalur/tauhid-sumber.mjs) dibaca dari berkas aplikasi. Kode `step`, kondisi alat, hasil, revisi dan penggunaan petunjuk disimpan per kegiatan. Kemajuan konsep, proses dan penerapan adalah catatan aktivitas lokal.
- Jalankan `node --test tests/lab.test.mjs` untuk seluruh model. Dengan Playwright tersedia, `node qa/lab.mjs` menuntaskan jalur panjang di peramban dan `node qa/lab-offline.mjs` menjalankan jalur pendek PAUD dengan unduhan suara serta pemulihan tanpa jaringan.
