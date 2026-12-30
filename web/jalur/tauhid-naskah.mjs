// Naskah game Tauhid (A), kisah nabi (N) dan kisah sahabat (H). Satu baris satu langkah:
//   @ latar waktu        # judul babak (kemajuan tersimpan di sini)      & KTL  tokoh yang tampil, & saja berarti tidak ada
//   G/K/T/L teks         Guru, Kila, Tera, Lipat berbicara
//   + benda x z [besar] [putar]   - benda   * benda (bergerak)   ! benda tahap [detik]   > K x z
//   ~ waktu [detik]      % hujan|banjir nilai [detik]
//   ? ketuk benda kali [sasaran] | ajakan        ? geser benda x z | ajakan        ? antar a,b tujuan[,tujuan2] | ajakan
//   ? tuju alat a,b | ajakan   ? bolak a b kali | ajakan   ? jejak x z x z … | ajakan   ? susun | potongan | potongan
//   ? pilih pertanyaan   lalu  = jawaban benar | G umpan balik   x jawaban lain | G umpan balik
//   ? pilah zona:Judul | zona:Judul   lalu  = benda K kalimat   . zona ya|tidak G umpan balik
// Nabi, sahabat, malaikat dan manusia lain tidak digambar dan tidak diberi suara tokoh. Guru yang menceritakan perkataannya.
// Tidak ada hewan. Hanya yang ada dalam Al-Qur’an dan hadis yang diceritakan, sumbernya di tauhid-sumber.md dan kartu Tanda.
export const naskah={
A0:`@ halaman pagi
& KT
# Menanam
K Assalamu’alaikum! Lihat, aku punya tiga biji.
K Ayo kita tanam. Bismillah.
+ tunas:1 -1.35 .55
+ tunas:2 0 .75
+ tunas:3 1.35 .55
+ biji:1 -.7 1.75
+ biji:2 0 1.9
+ biji:3 .7 1.75
? antar biji:1,biji:2,biji:3 tunas:1,tunas:2,tunas:3 | Geser bijinya ke tanah
G Bijinya sudah masuk ke tanah. Sekarang mereka butuh air.
# Siapa yang bisa membuat hujan?
K Aku mau membuat hujan! Ketuk aku, ya.
? ketuk kila 3 | Ketuk Kila
K Aku sudah melompat tinggi. Hujannya tidak turun.
T Sekarang aku! Jarumku bisa berputar.
? ketuk tera 3 | Ketuk Tera
T Tetap tidak ada hujan. Aku tidak bisa membuatnya.
G Tidak ada yang bisa menurunkan hujan, kecuali Allah.
K Kalau begitu, kita minta kepada Allah. Ya Allah, turunkanlah hujan untuk tanaman kami.
G Kita berdoa kepada Allah. Sambil menunggu, kita tetap merawat tanaman.
+ kendi 2 -.5
? tuju kendi tunas:1,tunas:2,tunas:3 | Siram semua tanaman
! tunas:1 .25 1
! tunas:2 .25 1
! tunas:3 .25 1
~ malam 3
G Malam datang. Hujannya belum turun. Kila dan Tera menunggu dengan sabar.
T Allah tahu kapan waktu yang paling baik.
# Hujan turun
~ mendung 3
G Keesokan harinya awan berkumpul. Tes. Tes. Tes.
% hujan 1 2
K Hujan! Alhamdulillah, Allah menurunkan hujan!
G Saat hujan turun, Nabi ﷺ berdoa: Allahumma shayyiban nafi‘an. Artinya, ya Allah, jadikanlah hujan yang bermanfaat.
! tunas:1 .7 4
! tunas:2 .7 4
! tunas:3 .7 4
G Lihat, tanamannya tumbuh!
% hujan 0 2
~ pagi 2
# Panen
! tunas:1 1 2
! tunas:2 1 2
! tunas:3 1 2
G Sekarang ada buahnya. Siapa yang menumbuhkannya?
? pilih Siapa yang menumbuhkan tanaman?
= Allah | G Betul. Kita menanam dan menyiram. Allah yang menumbuhkannya.
x Kila | K Aku hanya menyiram. Allah yang menumbuhkannya.
x Kendi | T Kendi hanya membawa air. Allah yang menumbuhkannya.
+ keranjang 0 1.7 1.1
+ tomat:1 -1.1 1.2
+ tomat:2 .75 1.05
+ tomat:3 1.7 1.2
? antar tomat:1,tomat:2,tomat:3 keranjang | Kumpulkan buahnya
K Alhamdulillah! Satu untukmu, Tera. Satu untuk tetangga.
G Air dari Allah. Tanaman dari Allah. Semua nikmat dari Allah.`,

N0:`@ gurun pagi
&
# Nabi Nuh mengajak kaumnya
G Bismillah. Ini kisah Nabi Nuh ‘alaihissalam.
G Kaumnya menyembah patung. Nabi Nuh mengajak mereka menyembah Allah saja.
G Ia mengajak pada siang hari.
~ malam 2
G Ia mengajak pada malam hari.
~ pagi 2
G Tetapi mereka menutup telinga. Mereka tidak mau mendengar.
G Nabi Nuh tetap sabar. Ia terus mengajak.
# Membuat kapal
G Lalu Allah memerintahkan Nabi Nuh membuat kapal yang besar.
+ bahtera 0 -.7
+ palu 1.5 1.1
+ papan -1.4 1.1
? ketuk palu 5 bahtera | Ketuk palunya untuk memasang papan
G Orang-orang lewat dan mengejeknya.
G Nabi Nuh tetap bekerja, karena Allah yang memerintahkan.
? ketuk palu 5 bahtera | Pasang papan yang terakhir
G Kapalnya selesai! Kapal itu dari papan dan pasak.
- palu
- papan
# Naik ke kapal
G Orang-orang beriman naik ke kapal. Hewan-hewan juga dibawa, berpasang-pasangan.
? jejak -1.9 1.5 -1.2 1.2 -.5 .9 0 .35 | Ikuti jejaknya ke kapal
G Nabi Nuh berkata, “Naiklah dengan menyebut nama Allah, saat berlayar dan berlabuhnya.”
G Ayo ucapkan bersama. Bismillah.
# Air datang
~ badai 2
% hujan 1 2
G Hujan turun sangat deras. Air juga memancar dari bumi.
% banjir 1 5
G Ombaknya besar seperti gunung!
? geser bahtera .75 -.9 | Geser kapalnya melewati ombak
? geser bahtera -.75 -.7 | Lewati ombak yang satu lagi
G Kapal itu terus berlayar. Allah yang menjaganya.
# Selamat
% hujan 0 2
G Lalu Allah memerintahkan bumi menelan airnya, dan hujan pun berhenti.
~ pagi 3
% banjir 0 5
G Air surut. Kapalnya berlabuh di gunung Judi. Mereka selamat!
? pilih Siapa yang menyelamatkan mereka?
= Allah | G Betul. Kapal hanya alat. Allah yang menyelamatkan mereka.
x Kapal yang besar | G Kapalnya memang besar. Tetapi kapal itu hanya papan dan pasak. Allah yang menyelamatkan mereka.
& KT
K Aku mau naik perahu Lipat. Ayo berangkat!
T Tunggu. Apa yang kita ucapkan dulu?
K Oh iya. Bismillah!
G Alhamdulillah. Allah menjaga orang yang taat kepada-Nya.`,

H0:`@ madinah pagi
&
# Anak di rumah Rasulullah ﷺ
G Bismillah. Ini kisah seorang anak di Madinah. Namanya Umar bin Abi Salamah.
G Waktu kecil, Umar diasuh oleh Rasulullah ﷺ.
+ alas 0 .5
+ nampan 0 .5
G Waktunya makan. Ada satu piring besar di tengah.
G Tangan Umar kecil bergerak ke sana kemari. Ambil di sini. Ambil di sana.
? ketuk nampan 4 | Ketuk piringnya
G Wah, piringnya jadi berantakan!
# Tiga pesan
G Lalu Rasulullah ﷺ memanggilnya, “Wahai anak.”
G “Sebutlah nama Allah.”
? pilih Apa yang kita ucapkan sebelum makan?
= Bismillah | G Betul. Bismillah artinya dengan nama Allah.
x Alhamdulillah | G Itu kita ucapkan sesudah makan. Sebelum makan, kita ucapkan bismillah.
G “Makanlah dengan tangan kananmu.”
? pilih Tangan mana yang dipakai untuk makan?
= Tangan kanan | G Betul. Angkat tangan kananmu tinggi-tinggi!
x Tangan kiri | G Coba tangan yang satu lagi. Rasulullah ﷺ mengajarkan makan dengan tangan kanan.
G “Dan makanlah yang dekat denganmu.”
+ kurma:jauh .75 -.05
+ kurma:dekat 0 1.45
? ketuk kurma:dekat 1 | Pilih kurma yang dekat denganmu
G Umar berkata, “Sejak itu, selalu begitu cara makanku.”
G Satu pesan waktu kecil. Umar mengingatnya sampai besar.
- kurma:jauh
- kurma:dekat
# Giliran Kila
& KT
K Aku lapar! Aku mau makan kurma.
+ kurma:1 -.7 1.3
T Ingat pesan Rasulullah ﷺ. Apa dulu?
K Bismillah.
? geser kurma:1 -1.5 .2 | Beri kurmanya kepada Kila
- kurma:1
K Alhamdulillah. Manis sekali.
G Makanan ini dari Allah. Kita menyebut nama-Nya di awal, dan memuji-Nya di akhir.`,

A1:`@ halaman pagi
& KT
# Dari mana mejanya?
+ meja 0 .2 1
T Lihat, aku merakit meja! Aku hebat, ya?
K Hebat! Mejamu dibuat dari apa?
? ketuk meja 1 | Ketuk mejanya untuk mencari asalnya
+ papan -1.3 1.1 1.2
T Dari papan kayu.
? ketuk papan 1 | Ketuk papannya
+ pohon 1.6 .7 1.3
T Papannya dari pohon.
? ketuk pohon 1 | Ketuk pohonnya
+ biji:1 .55 1.6 1.3
T Pohonnya tumbuh dari biji. Bijinya dari mana, ya? Aku tidak bisa membuat biji.
G Allah yang menciptakan biji. Allah yang menumbuhkan pohon. Tera merakit dari yang sudah ada.
T Berarti aku tukang rakit. Allah yang menciptakan.
- meja
- papan
- pohon
- biji:1
# Mana yang dirakit orang?
G Sekarang kita pisahkan. Mana yang dirakit orang, dan mana yang tidak bisa dibuat orang?
? pilah rakit:Dirakit orang | cipta:Orang tidak bisa membuatnya
= mobil K Mobil-mobilan ini punya roda dan sekrup.
. rakit ya T Betul. Orang merakitnya dari bahan yang sudah ada.
. cipta tidak T Coba lihat rodanya. Mobil ini dirakit orang.
= apel K Apel ini manis, dan ada bijinya.
. cipta ya G Betul. Tidak ada orang yang bisa menciptakan apel. Allah yang menciptakannya.
. rakit tidak T Aku punya obeng, tapi aku tidak bisa merakit apel.
= topi T Topi ini dijahit dari kain.
. rakit ya T Betul. Orang menjahitnya. Kainnya dari kapas, dan kapas tumbuh dari tanah.
. cipta tidak T Lihat jahitannya. Topi ini dibuat orang.
= bunga K Bunga ini mekar sendiri tadi pagi.
. cipta ya G Betul. Allah yang menciptakan bunga dan memekarkannya.
. rakit tidak K Kalau dirakit, bunganya tidak bisa tumbuh.
G Bahan mobil dan topi pun ciptaan Allah. Allah menciptakan segala sesuatu.
# Siapa yang kita sembah?
+ matahari 1.2 -5
! matahari 1 3
K Matahari besar dan terang sekali. Apa kita menyembahnya?
? pilih Siapa yang kita sembah?
= Allah, yang menciptakan matahari | G Betul. Kita menyembah Yang Menciptakan, bukan yang diciptakan.
x Matahari, karena besar | T Matahari terbit dan terbenam karena diatur Allah. Matahari juga ciptaan.
x Bulan, karena indah | T Bulan memang indah. Tapi bulan juga ciptaan Allah.
K Jadi, kalau melihat matahari, aku ingat Allah yang menciptakannya.
G Allah menciptakan segala sesuatu. Karena itu, hanya Allah yang kita sembah.`,

N1:`@ gurun sore
&
# Kaum yang salah menyembah
G Bismillah. Ini kisah Nabi Ibrahim ‘alaihissalam.
+ patung:1 -1.2 -.2
+ patung:2 1.2 -.4 .8
G Kaumnya menyembah patung. Mereka juga menyembah bintang, bulan, dan matahari.
? ketuk patung:1 2 | Ketuk patungnya
G Patung itu tidak bisa bicara. Tidak bisa melihat. Tidak bisa menolong.
G Nabi Ibrahim hanya menyembah Allah. Ia ingin kaumnya mau berpikir.
- patung:1
- patung:2
# Bintang
~ malam 3
+ bintang -1.1 -5
G Malam menjadi gelap.
! bintang 1 3
G Sebuah bintang terbit. Terang sekali!
G Nabi Ibrahim berkata kepada kaumnya, “Inilah Tuhanku.” Ia berkata begitu untuk menunjukkan kesalahan mereka.
G Kita lihat, apakah bintangnya tetap di sana?
? ketuk bintang 1 | Ketuk bintangnya
! bintang 0 4
G Bintang itu terbenam. Hilang!
G Nabi Ibrahim berkata, “Aku tidak suka kepada yang terbenam.”
# Bulan
+ rembulan .9 -5
! rembulan 1 3
G Lalu bulan terbit. Lebih besar dan lebih terang.
G Kaumnya menyembah bulan juga. Kita tunggu sebentar.
? ketuk rembulan 1 | Ketuk bulannya
! rembulan 0 4
G Bulan pun terbenam.
G Nabi Ibrahim berkata, jika bukan karena petunjuk Tuhannya, pasti ia tersesat.
# Matahari
~ pagi 4
+ matahari 0 -5
! matahari 1 4
G Matahari terbit! Paling besar, paling terang.
G Nabi Ibrahim berkata, “Ini lebih besar.”
? ketuk matahari 1 | Ketuk mataharinya
~ sore 3
! matahari 0 4
G Matahari pun terbenam.
? pilih Apa yang sama dari bintang, bulan, dan matahari?
= Semuanya terbenam | G Betul. Mereka diatur oleh Allah. Yang bisa hilang bukan Tuhan.
x Semuanya bisa menolong kita | G Mereka tidak mendengar doa. Mereka terbit dan terbenam karena diatur Allah.
# Hanya kepada Allah
G Nabi Ibrahim berkata, “Wahai kaumku, aku berlepas diri dari apa yang kamu persekutukan.”
G “Aku hadapkan wajahku kepada Allah yang menciptakan langit dan bumi.”
& KT
K Kalau malam ini aku melihat bintang, aku mau berkata masya Allah.
T Bintangnya indah. Yang kita sembah adalah Allah yang menciptakannya.
G Nabi Ibrahim berani berkata benar, walaupun ia sendirian.`,

H1:`@ gurun pagi
&
# Bilal beriman
G Bismillah. Ini kisah Bilal bin Rabah radhiyallahu ‘anhu.
G Bilal seorang budak di Makkah. Dulu, orang bisa dibeli dan disuruh-suruh.
G Bilal mendengar ajakan Rasulullah ﷺ. Sembahlah Allah saja, dan tinggalkan patung.
G Bilal beriman. Hatinya yakin, Allah Maha Esa.
G Orang-orang yang menyembah patung marah. Mereka menyakiti Bilal supaya ia berubah.
# Ahad, Ahad
+ matahari 1.1 -5
! matahari 1 2
G Matahari Makkah sangat panas. Mereka menjemur Bilal di bawahnya.
G Lalu mereka menyuruh anak-anak membawanya berkeliling lembah Makkah.
? jejak -1.9 .2 -1 1.3 0 .7 1 1.4 1.9 .4 | Ikuti jejaknya di lembah
G Bilal lelah. Bilal kesakitan. Tetapi ia terus berkata,
G “Ahad. Ahad.”
? pilih Apa arti Ahad?
= Allah Maha Esa | G Betul. Allah hanya satu, dan tidak ada yang setara dengan-Nya.
x Hari Minggu | G Namanya memang mirip. Yang diucapkan Bilal artinya Allah Maha Esa.
G Badannya bisa mereka sakiti. Imannya tidak bisa mereka ambil.
# Bebas
G Lalu Abu Bakar ash-Shiddiq memerdekakan Bilal. Bilal bebas!
+ tali 0 .9
? ketuk tali 3 | Ketuk talinya sampai lepas
- tali
G Umar bin Khattab berkata, Abu Bakar pemimpin kami, dan ia memerdekakan pemimpin kami.
G Orang yang dulu diremehkan, sekarang disebut pemimpin.
! matahari 0 3
- matahari
# Suara Bilal
+ rumahtanah:1 -1.5 -.9 1.1
+ rumahtanah:2 1.5 -1 1
+ palem -.3 -1.2 1.2
G Bilal pindah ke Madinah. Di sana, ia diperintahkan mengumandangkan azan.
G Dulu orang melarangnya menyebut Allah Maha Esa. Sekarang, suaranya memanggil orang untuk salat.
+ sandal 0 1
G Rasulullah ﷺ pernah bertanya, “Wahai Bilal, amal apa yang paling engkau harapkan? Aku mendengar suara sandalmu di surga.”
? ketuk sandal 4 | Ketuk sandalnya. Tap, tap, tap
G Bilal menjawab, setiap selesai bersuci, ia salat semampunya.
& KT
K Aku ingin punya hati yang kuat seperti Bilal.
T Kita mulai dengan menghafal surah Al-Ikhlas.
G Artinya, katakanlah, Dialah Allah, Yang Maha Esa.`,

A2:`@ halaman pagi
& KT
# Menghitung nikmat
+ stoples 0 -.1 1.2
K Aku mau menghitung semua nikmat Allah. Paling cuma lima!
+ cangkir -1.6 1.5
+ roti -.8 1.8
+ buku 0 1.95 .8
+ apel .8 1.8 .8
+ bunga 1.6 1.5 .8
? antar cangkir,roti,buku,apel,bunga stoples | Masukkan nikmatnya ke stoples
K Air, roti, ilmu, buah, bunga. Lima. Selesai!
T Matamu yang melihat bunga itu sudah dihitung?
K Belum. Telingaku juga belum. Eh, jantungku!
T Napasmu? Udara pagi? Teman yang menunggumu?
* stoples
K Stoplesnya sudah penuh, padahal aku belum selesai.
G Allah berfirman, “Dan jika kamu menghitung nikmat Allah, niscaya kamu tidak akan mampu menghitungnya.”
- stoples
# Tiga cara bersyukur
G Kalau tidak bisa dihitung, apa yang bisa kita lakukan? Bersyukur. Caranya ada tiga.
G Dengan hati, dengan ucapan, dan dengan perbuatan.
? pilah hati:Hati | ucapan:Ucapan | amal:Perbuatan
= apel K Aku yakin, apel ini dari Allah.
. hati ya G Betul. Yakin itu di dalam hati.
. ucapan tidak G Dengarkan lagi. Kila berkata ia yakin. Di mana tempatnya yakin?
. amal tidak G Belum ada yang dikerjakan. Kila baru meyakininya.
= cangkir K Hausku hilang. Alhamdulillah!
. ucapan ya G Betul. Allah rida kepada hamba yang memuji-Nya sesudah makan dan minum.
. hati tidak G Dengarkan lagi. Kila mengucapkan sesuatu.
. amal tidak G Dengarkan lagi. Kila mengucapkan sesuatu.
= roti T Aku mengantar separuh rotiku untuk tetangga.
. amal ya G Betul. Memakai nikmat untuk menolong orang adalah syukur dengan perbuatan.
. hati tidak G Tera tidak hanya merasa. Ia mengerjakan sesuatu.
. ucapan tidak G Tera tidak hanya berkata. Ia mengerjakan sesuatu.
= buku K Mataku sehat. Aku memakainya untuk membaca Al-Qur’an.
. amal ya G Betul. Mata yang sehat dipakai untuk taat kepada Allah.
. hati tidak G Kila mengerjakan sesuatu dengan matanya.
. ucapan tidak G Kila mengerjakan sesuatu dengan matanya.
# Nikmat yang dibagi
+ kurma:1 -1.1 .9
+ kurma:2 0 1.1
+ kurma:3 1.1 .9
K Kurmaku tiga piring. Kalau kubagi, nanti habis.
T Menurutmu, bersyukur itu disimpan semua atau dibagi?
? pilih Apa yang sebaiknya Kila lakukan?
= Makan secukupnya dan membagi sisanya | K Baik. Satu untukku, dua untuk dibagi. Bismillah.
x Menyimpan semuanya sampai berjamur | T Sayang sekali. Kurma yang berjamur tidak berguna untuk siapa pun.
+ rumahtanah:kiri -1.7 -.8 .8
+ rumahtanah:kanan 1.7 -.8 .8
? antar kurma:1,kurma:3 rumahtanah:kiri,rumahtanah:kanan | Antar kurmanya ke dua rumah tetangga
K Kurmaku berkurang, tapi kok aku malah senang?
G Karena nikmat itu dipakai di jalan yang Allah sukai.
G Sebelum tidur nanti, sebutkan tiga nikmat hari ini. Lalu ucapkan alhamdulillah.`,

N2:`@ gurun pagi
&
# Lembah yang sepi
G Bismillah. Ini kisah Hajar, istri Nabi Ibrahim ‘alaihissalam, dan bayinya, Ismail.
G Nabi Ibrahim membawa mereka ke sebuah lembah di Makkah. Waktu itu tidak ada orang. Tidak ada air.
+ kantong -.6 .6
+ kirbat .6 .6
G Ia meninggalkan sekantong kurma dan sekantong air. Lalu ia berjalan pergi.
? jejak 0 .2 .7 -.3 1.3 -.7 2 -1.2 | Ikuti jejak Nabi Ibrahim
G Hajar mengikutinya. “Wahai Ibrahim, ke mana engkau pergi? Engkau meninggalkan kami di lembah ini?”
G Ia bertanya berkali-kali. Nabi Ibrahim tidak menoleh.
G Lalu Hajar bertanya, “Apakah Allah yang memerintahkanmu?”
G Nabi Ibrahim menjawab, “Ya.”
G Hajar berkata, “Kalau begitu, Allah tidak akan menyia-nyiakan kami.”
G Lalu ia kembali ke tempatnya. Tenang, karena ia yakin kepada Allah.
G Setelah tidak terlihat lagi, Nabi Ibrahim berdoa untuk mereka.
# Airnya habis
G Hari berganti. Kurma dimakan, air diminum sedikit demi sedikit.
? ketuk kirbat 3 kirbat | Ketuk kantong airnya
G Habis. Tidak ada setetes pun. Ismail kecil sangat kehausan.
? pilih Hajar yakin Allah menolong. Lalu apa yang ia lakukan?
= Berlari mencari pertolongan | G Betul. Orang yang yakin kepada Allah tidak berhenti berusaha.
x Duduk saja, karena sudah yakin | G Hajar memang yakin. Karena yakin, ia bangkit dan berusaha.
x Marah lalu menyerah | G Hajar sedih, tetapi ia tidak menyerah.
# Safa dan Marwah
+ bukit:safa -1.75 -.6
+ bukit:marwah 1.75 -.6
G Hajar naik ke bukit Safa. Ia melihat ke kejauhan. Tidak ada siapa-siapa.
G Ia turun, lalu berlari ke bukit Marwah. Tidak ada siapa-siapa.
? bolak bukit:safa bukit:marwah 7 | Bantu Hajar berlari tujuh kali
G Tujuh kali! Kakinya lelah, tetapi harapannya tidak putus.
# Zamzam
G Lalu ia mendengar suara. Allah mengutus malaikat ke tempat Ismail.
+ zamzam 0 .9
! zamzam 1 3
G Air memancar dari tanah!
+ gundukan:1 -1.3 1.7 .8
+ gundukan:2 0 2 .8
+ gundukan:3 1.3 1.7 .8
? antar gundukan:1,gundukan:2,gundukan:3 zamzam keliling | Bantu Hajar membendung airnya dengan tanah
G Hajar minum, lalu menyusui Ismail. Malaikat berkata, “Janganlah kalian takut disia-siakan.”
G Air Zamzam masih mengalir sampai hari ini. Orang yang haji dan umrah juga berjalan dari Safa ke Marwah.
& KT
K Pertolongan Allah datang dari tempat yang tidak ia cari.
T Tapi ia tetap berlari dulu.
G Yakin kepada Allah, lalu berusaha. Allah tidak menyia-nyiakan hamba-Nya.`,

H2:`@ madinah pagi
&
# Air yang harus dibeli
G Bismillah. Ini kisah Utsman bin Affan radhiyallahu ‘anhu.
G Rasulullah ﷺ dan para sahabat baru pindah ke Madinah. Mereka sulit mendapat air yang segar.
+ sumurbatu 0 -.5
G Ada satu sumur yang airnya segar. Namanya sumur Rumah. Tetapi orang harus membayar untuk minum.
+ kendi:1 -1.4 1.2 .9
+ kendi:2 0 1.5 .9
+ kendi:3 1.4 1.2 .9
? ketuk kendi:2 2 | Ketuk kendinya
G Kosong. Orang yang tidak punya uang pulang dengan kendi kosong.
# Siapa yang mau membelinya?
G Rasulullah ﷺ bertanya, siapa yang mau membeli sumur Rumah lalu membaginya dengan kaum muslimin? Balasannya lebih baik di surga.
G Utsman mendengarnya. Ia mau!
- kendi:1
- kendi:2
- kendi:3
+ peti 1.3 1.1
+ koin:1 -1.6 1
+ koin:2 -1 1.5
+ koin:3 -.4 1.1
? antar koin:1,koin:2,koin:3 peti | Bayar sumurnya dengan harta Utsman
G Sumur itu sekarang milik Utsman. Ia bisa saja menjual airnya.
? pilih Menurutmu, apa yang Utsman lakukan?
= Membuka sumurnya untuk semua orang | G Betul. Ia mengharap balasan dari Allah, bukan keuntungan.
x Menjual airnya lebih mahal | G Itu yang biasa dilakukan pedagang. Utsman memilih yang lebih baik.
x Mengunci sumurnya | G Kalau dikunci, orang tetap kehausan. Utsman memilih yang lebih baik.
- peti
# Timba untuk semua
G Orang kaya boleh minum. Orang miskin boleh minum. Orang yang sedang bepergian juga boleh.
+ kendi:1 -1.4 1.2 .9
+ kendi:2 0 1.5 .9
+ kendi:3 1.4 1.2 .9
+ timba .95 -.1
? tuju timba kendi:1,kendi:2,kendi:3 | Geser timbanya, isi semua kendi
G Tidak ada lagi yang pulang dengan kendi kosong.
G Dulu kendi mereka kosong. Sekarang semuanya bisa minum.
# Tidak akan hilang
& KT
K Uang Utsman habis untuk membeli sumur. Apa ia tidak rugi?
G Allah memberi perumpamaan. Satu biji menumbuhkan tujuh tangkai, dan di setiap tangkai ada seratus biji.
- kendi:1
- kendi:2
- kendi:3
- timba
- sumurbatu
+ gandum 0 .9 1.2
! gandum 1 4
? ketuk gandum 1 | Ketuk tangkainya
T Tujuh kali seratus. Tujuh ratus biji!
G Yang diberikan karena Allah tidak hilang. Allah melipatgandakannya bagi siapa yang Dia kehendaki.
K Aku tidak punya sumur. Tapi aku punya dua botol air.
T Satu untukku? Alhamdulillah.`,

A3:`@ halaman sore
& KTL
# Batu di tepi halaman
+ batutegak 1.5 .7
L Aku mendengar cerita. Katanya, batu ini bisa mengabulkan permintaan.
T Benarkah? Jangan langsung percaya. Ayo kita periksa.
? ketuk batutegak 3 | Ketuk batunya. Apa ia menjawab?
T Halo, batu? Kamu mendengarku?
K Tidak menjawab. Tidak bergerak. Kena hujan saja ia tidak bisa berteduh.
G Batu tidak mendengar, tidak melihat, dan tidak bisa menolong. Siapa pun yang meminta kepadanya telah keliru.
L Berarti cerita itu salah. Untung kita periksa.
- batutegak
# Minta tolong ke siapa?
G Kalau butuh sesuatu, ke mana kita pergi? Pilih tempat yang tepat.
? pilah teman:Minta bantuan teman | doa:Berdoa kepada Allah | batu:Minta kepada batu
= buku K Bukuku ada di rak yang tinggi. Tanganku tidak sampai.
. teman ya T Ini bukumu. Aku bisa mengambilnya, jadi kamu boleh meminta tolong kepadaku.
. doa ya G Boleh. Semua urusan boleh didoakan. Lalu mintalah bantuan teman yang mampu.
. batu tidak G Batu tidak bisa bergerak, apalagi mengambil buku. Coba yang lain.
= awan T Sudah lama hujan tidak turun. Tanah mulai retak.
. doa ya G Betul. Hanya Allah yang menurunkan hujan. Kita berdoa kepada-Nya.
. teman tidak T Aku ingin membantu, tetapi aku tidak bisa menurunkan hujan.
. batu tidak G Batu itu sendiri menunggu hujan. Coba yang lain.
= teko L Kakekku sedang sakit. Aku ingin beliau sembuh.
. doa ya G Betul. Allah yang menyembuhkan. Kita berdoa, lalu berusaha pergi ke dokter.
. teman ya T Aku bantu mencari dokter. Itu usaha yang baik. Yang menyembuhkan adalah Allah, jadi kita juga berdoa.
. batu tidak G Batu tidak bisa menyembuhkan siapa pun. Coba yang lain.
= bulan K Aku pernah berbohong. Aku ingin dosaku diampuni.
. doa ya G Betul. Hanya Allah yang mengampuni dosa. Kepada orang yang kamu bohongi, minta maaflah juga.
. teman tidak T Aku bisa memaafkan kesalahanmu kepadaku. Tetapi dosa hanya diampuni oleh Allah.
. batu tidak G Batu tidak bisa mengampuni. Coba yang lain.
# Gelang jimat
+ jimat 0 1
L Aku menemukan gelang. Katanya, siapa yang memakainya akan aman dari bahaya.
? pilih Apa yang harus Lipat lakukan?
= Membuangnya dan meminta perlindungan kepada Allah | G Betul. Rasulullah ﷺ bersabda, siapa pun yang menggantung jimat, maka ia telah berbuat syirik.
x Memakainya, siapa tahu benar | G Gelang tidak bisa menjaga siapa pun. Yang menjaga kita adalah Allah.
x Menyimpannya di laci untuk berjaga-jaga | G Kalau disimpan karena yakin ia melindungi, keyakinannya tetap keliru.
+ keranjang 1.4 1.3 1.1
? antar jimat keranjang | Buang jimatnya
L Sekarang tanganku ringan. Hatiku juga.
# Allah dekat
G Allah berfirman, “Aku kabulkan permohonan orang yang berdoa apabila dia berdoa kepada-Ku.”
K Jadi aku tidak perlu lewat batu, gelang, atau siapa pun?
G Tidak perlu. Berdoalah langsung kepada Allah.
T Lalu tetap berusaha, dan boleh meminta bantuan teman yang mampu.
G Itulah makna ayat yang kita baca setiap salat. Hanya kepada Engkaulah kami menyembah, dan hanya kepada Engkaulah kami mohon pertolongan.`,

N3:`@ laut sore
&
# Naik ke kapal
G Bismillah. Ini kisah Nabi Yunus ‘alaihissalam.
G Nabi Yunus mengajak kaumnya menyembah Allah. Mereka menolak.
G Ia pergi dalam keadaan marah, padahal belum ada izin dari Allah.
+ kapallayar .2 -2.6
? jejak -1.8 1.3 -1 .7 -.4 .2 0 -.7 | Ikuti jejaknya ke kapal
G Ia menaiki kapal yang penuh muatan.
~ badai 3
% hujan 1 2
* kapallayar
G Di tengah laut, kapal itu dalam bahaya. Orang-orang membuat undian, siapa yang harus turun.
+ undian 0 1
? ketuk undian 3 | Ketuk undiannya
G Undiannya jatuh kepada Nabi Yunus. Ia masuk ke laut, lalu ditelan seekor ikan besar.
- undian
- kapallayar
# Gelap di atas gelap
~ pekat 3
% hujan 0 1
G Gelapnya malam.
G Gelapnya laut.
G Gelapnya perut ikan.
G Tidak ada teman. Tidak ada lampu. Tidak ada orang yang tahu ia di mana.
? pilih Siapa yang mengetahui keadaan Nabi Yunus?
= Allah | G Betul. Tidak ada tempat yang terlalu gelap atau terlalu dalam bagi pengetahuan Allah.
x Tidak ada | G Tidak ada manusia yang tahu. Tetapi Allah mengetahuinya.
# Doa Nabi Yunus
G Di sana, Nabi Yunus berdoa. Ayo susun doanya.
? susun La ilaha illa anta | subhanaka | inni kuntu minazh zhalimin
G Artinya, tidak ada tuhan yang berhak disembah selain Engkau. Mahasuci Engkau. Sungguh, aku termasuk orang yang zalim.
G Pertama, ia mengesakan Allah. Lalu ia menyucikan-Nya. Lalu ia mengakui kesalahannya.
G Allah berfirman, “Maka Kami kabulkan doanya dan Kami selamatkan dia dari kedukaan.”
# Selamat
~ fajar 4
G Allah mengeluarkannya ke daratan. Nabi Yunus masih sakit dan lemah.
+ labu .2 .7
! labu 1 4
G Allah menumbuhkan pohon sejenis labu di dekatnya.
? ketuk labu 1 | Ketuk daunnya
~ pagi 3
G Lalu ia kembali kepada kaumnya. Jumlah mereka seratus ribu atau lebih. Kali ini, mereka beriman!
& KT
K Kadang aku merasa sendirian juga, waktu lampunya mati.
? pilih Apa yang bisa Kila lakukan?
= Berdoa kepada Allah, lalu bercerita kepada orang yang ia percaya | G Betul. Allah mendengar doamu, dan Dia menyuruh kita saling menolong.
x Diam saja dan memendamnya | T Jangan dipendam. Berdoalah, lalu ceritakan kepadaku.
G Allah berfirman, “Dan demikianlah Kami menyelamatkan orang-orang yang beriman.”`,

H3:`@ madinah pagi
&
# Di belakang Rasulullah ﷺ
G Bismillah. Ini kisah Abdullah bin Abbas radhiyallahu ‘anhuma. Waktu itu ia masih anak-anak.
G Suatu hari, ia dibonceng Rasulullah ﷺ. Ia duduk tepat di belakang beliau.
G Bayangkan. Kamu kecil, dan di depanmu ada Rasulullah ﷺ. Tunggangannya berjalan pelan.
? jejak -2 1.5 -1.2 .8 -.3 1.2 .5 .6 1.3 1 2 .2 | Ikuti perjalanan mereka
G Lalu beliau memanggil, “Wahai anak, aku akan mengajarimu beberapa kalimat.”
G Bukan harta. Bukan mainan. Beliau memberi beberapa kalimat, dan Ibnu Abbas menyimpannya seumur hidup.
# Jagalah Allah
+ gulungan:1 0 .7 1.2
? ketuk gulungan:1 1 | Buka kalimat yang pertama
G “Jagalah Allah, niscaya Allah menjagamu.”
G Menjaga Allah artinya menjaga perintah-Nya dan menjauhi larangan-Nya.
? pilih Azan terdengar, dan kamu sedang asyik bermain. Bagaimana cara menjaga perintah Allah?
= Berhenti sebentar, lalu salat | G Betul. Kamu menjaga perintah Allah, dan Allah menjagamu.
x Menunggu sampai permainannya tamat | G Permainannya bisa menunggu. Waktu salat tidak menunggu.
G “Jagalah Allah, niscaya engkau mendapati-Nya di hadapanmu.” Artinya, Allah menolong dan membimbingmu.
- gulungan:1
# Mintalah kepada Allah
+ gulungan:2 0 .7 1.2
? ketuk gulungan:2 1 | Buka kalimat yang kedua
G “Jika engkau meminta, mintalah kepada Allah. Jika engkau memohon pertolongan, mohonlah pertolongan kepada Allah.”
? susun Jika engkau meminta | mintalah | kepada Allah
G Mau sesuatu yang kecil atau besar, yang pertama kita datangi adalah Allah.
- gulungan:2
# Seluruh manusia berkumpul
+ gulungan:3 0 .7 1.2
? ketuk gulungan:3 1 | Buka kalimat yang ketiga
- gulungan:3
G Lalu beliau meminta Ibnu Abbas membayangkan sesuatu yang sangat besar.
+ kerikil:1 -1.6 1.5
+ kerikil:2 -.6 1.8
+ kerikil:3 .5 1.8
+ kerikil:4 1.5 1.5
+ rumahtanah:tengah 0 .1 .9
G “Seandainya seluruh manusia berkumpul untuk memberimu satu manfaat, mereka tidak akan mampu, kecuali yang telah Allah tetapkan untukmu.”
? antar kerikil:1,kerikil:2,kerikil:3,kerikil:4 rumahtanah:tengah keliling | Kumpulkan batu-batu ini, seolah semua orang berkumpul
G “Dan seandainya mereka berkumpul untuk mencelakaimu, mereka tidak akan mampu, kecuali yang telah Allah tetapkan atasmu.”
G Semua orang di bumi, bersama-sama, tidak bisa mengubah ketetapan Allah.
G “Pena-pena telah diangkat, dan lembaran-lembaran telah kering.” Artinya, semuanya sudah ditetapkan Allah.
G Jadi hatimu boleh tenang. Berusahalah, dan jangan takut berlebihan kepada siapa pun.
? pilih Teman berkata, “Kalau tidak mau mencontek, kamu tidak punya teman.” Apa yang kamu lakukan?
= Tetap jujur, dan meminta pertolongan kepada Allah | G Betul. Temanmu tidak bisa mengambil apa pun yang sudah Allah tetapkan untukmu.
x Ikut mencontek supaya tidak dijauhi | G Rasa takut dijauhi itu wajar. Ingat pesan tadi. Allah yang menjagamu ketika kamu menjaga perintah-Nya.
# Anak itu tumbuh besar
G Rasulullah ﷺ juga pernah mendoakannya, “Ya Allah, pahamkanlah ia dalam agama.”
G Ibnu Abbas tumbuh menjadi ulama besar. Orang datang dari jauh untuk belajar kepadanya.
G Dan kalimat di atas tunggangan itu, ia ceritakan kepada orang-orang, sampai akhirnya terdengar olehmu hari ini.
& KT
K Aku mau menyimpannya juga. Jagalah Allah, niscaya Allah menjagamu.
T Jika engkau meminta, mintalah kepada Allah.
G Beliau memanggil, “Wahai anak.” Seolah pesan itu juga untukmu.`,

A4:`@ halaman malam
& KTL
# Kue di malam gelap
+ meja 0 .1 .95
+ kue .1 1.5 .8
L Gelap sekali. Kalau aku mengambil kue ini, tidak ada yang melihat, kan?
T Aku memang tidak melihat apa-apa.
K Cahayaku juga tidak sampai ke sana.
? pilih Benarkah tidak ada yang melihat?
= Allah melihat | G Betul. Allah Al-Bashir, Yang Maha Melihat. Gelap tidak menghalangi penglihatan-Nya.
x Benar, karena gelap | G Gelap menghalangi mata kita. Gelap tidak menghalangi penglihatan Allah.
L Ini kue untuk tamu besok. Aku kembalikan saja.
? antar kue meja | Kembalikan kuenya ke meja
- meja
- kue
# Kenali nama-Nya
G Allah memiliki nama-nama yang paling baik. Dengarkan kejadiannya, lalu cari nama yang cocok.
? pilah dengar:Maha Mendengar | tahu:Maha Mengetahui | rezeki:Maha Pemberi Rezeki
= lonceng:kain K Aku berdoa dengan suara yang sangat pelan. Hampir tidak ada bunyinya.
. dengar ya G Betul. As-Sami‘, Yang Maha Mendengar. Doa yang paling pelan pun Allah dengar.
. tahu tidak G Itu juga nama Allah. Kejadian ini tentang suara. Nama mana yang cocok?
. rezeki tidak G Itu juga nama Allah. Kejadian ini tentang suara. Nama mana yang cocok?
= kunci T Aku menyimpan rahasia. Tidak kuucapkan dan tidak kutulis. Hanya ada di dalam hatiku.
. tahu ya G Betul. Al-‘Alim, Yang Maha Mengetahui. Allah mengetahui isi hati, yang kita ucapkan dan yang kita simpan.
. dengar tidak G Itu juga nama Allah. Rahasia Tera tidak diucapkan. Nama mana yang cocok?
. rezeki tidak G Itu juga nama Allah. Kejadian ini tentang rahasia di dalam hati. Nama mana yang cocok?
= apel L Di laut, di hutan, dan di padang pasir, semua yang hidup mendapat makanan.
. rezeki ya G Betul. Ar-Razzaq, Yang Maha Pemberi Rezeki. Allah memberi rezeki kepada semua makhluk-Nya.
. dengar tidak G Itu juga nama Allah. Kejadian ini tentang makanan untuk semua. Nama mana yang cocok?
. tahu tidak G Itu juga nama Allah. Kejadian ini tentang makanan untuk semua. Nama mana yang cocok?
# Tidak ada yang serupa
K Aku melihat dengan cahaya. Kamu mendengar dengan telinga. Bagaimana Allah mendengar dan melihat?
G Allah berfirman, “Tidak ada sesuatu pun yang serupa dengan Dia. Dan Dia Yang Maha Mendengar, Maha Melihat.”
? pilih Mana sikap yang benar?
= Yakin Allah mendengar dan melihat, tanpa menyamakan-Nya dengan makhluk | G Betul. Kita yakin seperti yang Allah kabarkan, dan tidak menanyakan bagaimana caranya.
x Membayangkan Allah seperti manusia yang sangat besar | G Tidak ada yang serupa dengan Allah. Jangan menggambarkan-Nya di dalam pikiran.
x Berkata bahwa Allah tidak benar-benar mendengar | G Allah sendiri mengabarkan bahwa Dia Maha Mendengar. Kita menerima kabar-Nya.
L Lalu, Allah di mana?
G Allah Maha Tinggi, di atas ‘Arsy, sesuai dengan kebesaran-Nya. Begitu yang dikabarkan Al-Qur’an.
G Ilmu-Nya meliputi segala sesuatu. Tidak ada yang tersembunyi dari-Nya, di darat, di laut, atau di dalam hati.
# Dari Al-Qur’an dan hadis
T Aku ingin membuat nama yang bagus untuk Allah. Boleh?
? pilih Dari mana kita mengetahui nama Allah?
= Dari Al-Qur’an dan hadis yang sahih | G Betul. Allah yang mengabarkan nama-Nya. Kita tidak mengarangnya sendiri.
x Dari kata apa saja yang terdengar indah | G Niatnya baik. Tetapi yang paling mengetahui tentang Allah adalah Allah sendiri.
G Allah berfirman, “Dan Allah memiliki Asmaul Husna, maka bermohonlah kepada-Nya dengan menyebut Asmaul Husna itu.”
K Ya Razzaq, berilah kami rezeki yang halal.
T Ya ‘Alim, ajarilah kami ilmu yang bermanfaat.
G Semakin kita mengenal Allah, semakin kita mencintai-Nya dan malu berbuat buruk.`,

N4:`@ laut malam
&
# Pergi pada malam hari
G Bismillah. Ini kisah Nabi Musa ‘alaihissalam dan Bani Israil.
G Fir‘aun menindas mereka bertahun-tahun. Lalu Allah memerintahkan Nabi Musa membawa mereka pergi pada malam hari.
? jejak -2 1.6 -1.3 1 -.6 1.3 0 .5 | Ikuti jejak mereka dalam gelap
~ fajar 4
G Matahari terbit. Di depan mereka ada laut yang luas.
+ debu:1 -2.6 .2 1.1
+ debu:2 2.7 .4 1.2
G Di belakang mereka ada debu yang membubung. Fir‘aun dan pasukannya mengejar!
G Orang-orang berkata, “Kita benar-benar akan tersusul.”
# Satu kalimat Nabi Musa
G Tidak ada kapal. Tidak ada jembatan. Tidak ada jalan ke kiri atau ke kanan.
? pilih Kalau kamu berdiri di sana, apa yang membuat hatimu kuat?
= Ingat bahwa Allah mendengar, melihat, dan menolong | G Itulah yang ada di hati Nabi Musa.
x Berharap pasukannya lelah sendiri | G Harapan itu lemah. Dengarkan apa yang dikatakan Nabi Musa.
G Nabi Musa menjawab, “Sekali-kali tidak akan tersusul. Sesungguhnya Tuhanku bersamaku. Dia akan memberi petunjuk kepadaku.”
G Lautnya belum terbelah waktu itu. Jalannya belum terlihat. Nabi Musa sudah yakin.
# Laut terbelah
G Lalu Allah mewahyukan, “Pukullah laut itu dengan tongkatmu.”
+ tongkat 1.4 1.1
? geser tongkat 0 -.9 | Geser tongkatnya ke tepi laut
+ belahan 0 -1.4
! belahan 1 4
G Laut itu terbelah! Setiap belahan seperti gunung yang besar.
- tongkat
? pilih Siapa yang membelah laut?
= Allah | G Betul. Tongkat itu hanya kayu. Allah yang membelah laut dengan kekuasaan-Nya.
x Tongkat yang sakti | G Tongkat tidak punya kekuatan sendiri. Nabi Musa memukul laut karena perintah Allah.
? jejak 0 -.6 0 -2 0 -3.6 0 -5.4 | Menyeberang di antara dua dinding air
G Allah menyelamatkan Nabi Musa dan semua orang yang bersamanya.
# Setelah selamat
! belahan 0 4
- debu:1
- debu:2
~ pagi 3
G Fir‘aun dan pasukannya mengejar ke tengah laut. Lalu Allah menenggelamkan mereka.
G Orang yang merasa paling kuat, kalah. Orang yang bersandar kepada Allah, selamat.
G Hari itu hari Asyura. Nabi Musa berpuasa pada hari itu, dan Rasulullah ﷺ juga berpuasa.
& KT
K Besok aku harus bicara di depan kelas. Rasanya seperti berdiri di depan laut.
T Siapkan bahannya, lalu katakan seperti Nabi Musa. Tuhanku akan memberi petunjuk kepadaku.
G Keberanian Nabi Musa datang dari keyakinannya kepada Allah.`,

H4:`@ madinah sore
&
# Perempuan yang mengadu
G Bismillah. Ini kisah Khaulah binti Tsa‘labah radhiyallahu ‘anha.
+ rumahtanah:besar 0 -.7 1.7
G Khaulah punya masalah berat di rumahnya. Ucapan suaminya membuat ia sangat sedih.
? jejak -1.9 1.6 -1.2 1.1 -.6 1 0 .5 | Ikuti langkahnya ke rumah Rasulullah ﷺ
G Ia menceritakan semuanya kepada Rasulullah ﷺ. Suaranya pelan.
G Aisyah radhiyallahu ‘anha ada di rumah itu juga, di sudut yang sama. Tetapi ia tidak mendengar ucapan Khaulah.
# Sampai mana telinga kita?
- rumahtanah:besar
+ lonceng:besar -1.5 .5 1.3
+ lonceng:kecil 0 .8 .75
+ lonceng:kain 1.5 .5
G Coba kita uji. Ketuk lonceng yang besar.
? ketuk lonceng:besar 1 | Ketuk lonceng besar
G Bunyinya terdengar sampai ujung jalan.
? ketuk lonceng:kecil 1 | Ketuk lonceng kecil
G Yang ini hanya terdengar dari dekat.
? ketuk lonceng:kain 1 | Ketuk lonceng yang dibungkus kain
G Yang dibungkus kain hampir tidak terdengar, padahal kita berdiri di sampingnya.
G Telinga kita punya batas. Aisyah pun tidak mendengar, padahal ia di rumah yang sama.
- lonceng:besar
- lonceng:kecil
- lonceng:kain
# Allah mendengarnya
+ rumahtanah:besar 0 -.7 1.7
~ malam 3
G Lalu turunlah ayat Al-Qur’an tentang Khaulah.
G “Sungguh, Allah telah mendengar ucapan perempuan yang mengajukan gugatan kepadamu tentang suaminya, dan mengadukan halnya kepada Allah.”
G Aisyah berkata, “Segala puji bagi Allah yang pendengaran-Nya meliputi semua suara.”
? pilih Mengapa Aisyah begitu kagum?
= Allah mendengar percakapan yang tidak ia dengar dari sudut rumah | G Betul. Allah Maha Tinggi di atas ‘Arsy, dan tidak ada suara yang luput dari pendengaran-Nya.
x Khaulah berbicara sangat keras | G Justru suaranya pelan. Aisyah yang serumah saja tidak mendengarnya.
G Allah juga menurunkan jalan keluar untuk masalah Khaulah. Masalah di satu rumah kecil, dijawab dengan ayat yang dibaca sampai hari ini.
# Bisikan doamu
+ lentera 0 1
G Sekarang giliranmu. Bisikkan satu doa kepada Allah. Tidak perlu keras.
? ketuk lentera 1 | Kalau sudah, ketuk lenteranya
& KT
K Aku kira doa harus panjang dan keras.
T Doa Khaulah hanya cerita yang jujur, dengan suara pelan.
G Kalau hatimu berat, mengadulah kepada Allah. Lalu ceritakan juga kepada orang dewasa yang kamu percaya.`,

A5:`@ halaman sore
& KT
# Rencana Kila
+ batujalan:1 -1.2 1
+ batujalan:2 .1 1.6
+ batujalan:3 1.3 .9
T Banyak batu di jalan. Besok pagi orang bisa tersandung.
K Kita bereskan malam ini. Lalu kita pasang papan besar. Dikerjakan oleh Kila!
T Hmm. Kita kerjakan dulu. Soal papan, nanti kita pikirkan.
~ malam 3
# Bekerja diam-diam
+ gerobak -1.6 -.4
? antar batujalan:1,batujalan:2,batujalan:3 gerobak | Pindahkan batunya ke gerobak
K Bersih! Sekarang tidak ada yang tersandung.
+ rumah 1.6 -.7 1.05
+ roti 0 1.5
T Tetangga kita baru sembuh. Ini roti untuknya.
? antar roti rumah samping | Taruh rotinya di depan rumah
K Kita ketuk pintunya, lalu bilang ini dari Kila yang baik hati?
T Taruh saja. Ayo pulang pelan-pelan.
# Papan nama
+ papannama 0 1
K Semuanya sudah selesai. Sekarang papan namaku!
? pilih Apa saranmu untuk Kila?
= Periksa niatmu dulu. Ini untuk siapa? | K Hmm. Aku ingin dipuji. Aku perbaiki niatku. Aku mengerjakannya karena Allah.
= Papannya tidak perlu. Allah sudah melihat | K Betul. Allah melihatnya, walaupun tidak ada tulisan namaku.
x Pasang yang besar supaya semua memuji | T Kalau yang kamu cari pujian, setelah pujiannya habis, apa yang tersisa?
G Rasulullah ﷺ bersabda, “Sesungguhnya segala amalan itu tergantung pada niatnya.”
? ketuk papannama 3 | Bongkar papannya
- papannama
- roti
# Pagi harinya
~ pagi 4
& KTL
L Wah, jalannya bersih! Siapa yang mengerjakannya?
K Alhamdulillah, jadi enak dilewati.
T Kila, kamu tidak bilang itu kamu?
K Tidak perlu. Yang aku harapkan balasan dari Allah.
G Ikhlas artinya mengerjakan karena Allah. Dilihat orang atau tidak, tetap dikerjakan.
# Menilai niat siapa?
L Kemarin ada orang bersedekah di depan banyak orang. Pasti ia ingin dipuji!
? pilih Apa jawabanmu untuk Lipat?
= Kita tidak tahu isi hatinya. Kita periksa hati sendiri | G Betul. Sedekah yang tampak pun baik kalau karena Allah. Isi hati hanya Allah yang tahu.
x Benar, itu pasti pamer | G Dari mana kita tahu? Yang mengetahui isi hati hanya Allah.
L Astagfirullah. Aku menuduh tanpa tahu.
G Allah berfirman, “Sesungguhnya salatku, ibadahku, hidupku dan matiku hanyalah untuk Allah, Tuhan seluruh alam.”
T Minggu ini aku mau punya satu kebaikan rahasia.
K Aku juga. Tapi jangan tanya apa, ya!`,

N5:`@ gurun pagi
&
# Di dasar sumur
G Bismillah. Ini kisah Nabi Yusuf ‘alaihissalam.
G Saudara-saudaranya iri kepadanya. Mereka membawanya jauh, lalu memasukkannya ke dasar sumur.
+ sumurbatu 0 -.1 1.1
G Yusuf masih kecil. Gelap, dan ia sendirian. Tetapi Allah tidak meninggalkannya.
G Allah mewahyukan bahwa suatu hari nanti, Yusuf akan menceritakan perbuatan ini kepada mereka.
G Sekelompok musafir lewat. Seseorang menurunkan timba untuk mengambil air.
? ketuk sumurbatu 3 | Tarik timbanya
G “Oh, senangnya, ini ada seorang anak muda!” Yusuf selamat. Tetapi ia dijual dengan harga murah.
- sumurbatu
# Dipenjara tanpa salah
G Di Mesir, Yusuf tumbuh menjadi orang yang jujur. Lalu ia difitnah dan dipenjara.
+ jeruji 0 .2
~ malam 3
G Bertahun-tahun ia di sana, padahal ia tidak bersalah.
G Di penjara pun ia mengajak orang menyembah Allah. Ia bertanya, manakah yang baik, tuhan yang bermacam-macam, ataukah Allah Yang Maha Esa?
? pilih Yusuf difitnah dan dipenjara. Apa yang tidak ia tinggalkan?
= Keyakinannya kepada Allah | G Betul. Tempatnya berubah-ubah. Keyakinannya tetap.
x Keinginannya membalas dendam | G Tidak ada kata-kata dendam darinya. Yang ia jaga adalah keyakinannya kepada Allah.
~ pagi 3
! jeruji 1 3
G Akhirnya kebenaran terbukti, dan Yusuf keluar dari penjara.
- jeruji
# Menyimpan gandum
+ lumbung 0 -.8
+ karung:1 -1.5 1.2
+ karung:2 -.5 1.6
+ karung:3 .5 1.6
+ karung:4 1.5 1.2
G Yusuf dipercaya menjaga persediaan makanan Mesir. Tujuh tahun panen, lalu akan datang tujuh tahun yang sangat sulit.
? antar karung:1,karung:2,karung:3,karung:4 lumbung | Simpan gandumnya di lumbung
G Tahun-tahun sulit pun datang. Orang-orang dari negeri lain datang meminta makanan.
G Di antara mereka, ada saudara-saudara yang dulu membuangnya. Mereka tidak mengenalinya. Yusuf mengenali mereka.
# Saat ia bisa membalas
G Sekarang Yusuf yang kuat. Mereka lapar dan lemah. Satu perintah saja, dan ia bisa membalas semuanya.
? pilih Kalau kamu ada di tempatnya, mana yang paling berat dan paling mulia?
= Memaafkan karena Allah | G Itulah yang dipilih Nabi Yusuf.
x Membuat mereka merasakan sumur itu juga | G Keinginan membalas itu terasa kuat. Dengarkan apa yang dipilih Nabi Yusuf.
G Ia berkata, “Pada hari ini tidak ada cercaan terhadap kamu, mudah-mudahan Allah mengampuni kamu.”
G Ia tidak menyebut dirinya hebat. Ia berkata, “Sungguh, Allah telah melimpahkan karunia-Nya kepada kami.”
G “Sesungguhnya barang siapa bertakwa dan bersabar, maka sungguh, Allah tidak menyia-nyiakan pahala orang yang berbuat baik.”
# Pulang
+ baju 1.3 1.2
G Ayahnya sudah lama bersedih sampai tidak bisa melihat. Yusuf menitipkan bajunya untuk beliau.
? geser baju -1.2 .6 | Kirimkan bajunya kepada ayahnya
G Dengan izin Allah, ayahnya bisa melihat kembali. Keluarga itu berkumpul lagi.
& KT
K Memaafkan itu berarti pura-pura tidak sakit?
T Tidak. Sakitnya nyata. Ia memilih tidak membalas, dan menyerahkannya kepada Allah.
G Memaafkan juga tidak berarti membiarkan orang terus menyakitimu. Kalau ada yang menyakitimu, ceritakan kepada orang dewasa yang kamu percaya.`,

H5:`@ madinah sore
&
# Tamu yang lapar
G Bismillah. Ini kisah sebuah keluarga Anshar di Madinah.
+ rumahtanah:1 -1.6 -.7 1
+ rumahtanah:2 0 -1 1
+ rumahtanah:3 1.6 -.7 1
G Seseorang datang kepada Rasulullah ﷺ dalam keadaan lapar. Beliau menanyakan makanan ke rumah-rumah istri beliau.
? ketuk rumahtanah:1 1 | Tanyakan di rumah pertama
G “Yang ada hanya air.”
? ketuk rumahtanah:2 1 | Tanyakan di rumah kedua
G “Yang ada hanya air.” Begitu juga jawaban dari rumah-rumah berikutnya.
G Rumah Rasulullah ﷺ sendiri tidak punya makanan malam itu.
G Beliau bertanya, “Siapa yang mau menjamu orang ini?” Seorang laki-laki Anshar menjawab, “Aku.”
- rumahtanah:1
- rumahtanah:2
- rumahtanah:3
# Hanya cukup untuk anak-anak
~ malam 3
+ meja 0 .3 .95
+ pelita .5 -.75
+ mangkuk -1.4 1.4
G Di rumah, istrinya berkata, “Tidak ada apa-apa, kecuali makanan untuk anak-anak kita.”
G Mereka tidak menolak tamunya. Anak-anak ditidurkan, dan makanan itu disiapkan.
? antar mangkuk meja | Hidangkan makanannya
G Makanannya sedikit. Kalau lampunya menyala, tamu itu akan melihat tuan rumahnya tidak makan. Ia pasti merasa tidak enak.
? pilih Apa akal mereka supaya tamunya tetap nyaman?
= Memadamkan lampu, seolah sedang memperbaikinya | G Betul. Mereka menjaga perut tamunya, dan juga perasaannya.
x Memberi tahu tamu bahwa makanannya kurang | G Tamu itu akan berhenti makan karena sungkan. Mereka memilih cara yang lebih lembut.
# Gelap
? ketuk pelita 1 pelita | Padamkan lampunya
~ pekat 2
G Dalam gelap, suami istri itu berpura-pura ikut makan. Tamunya makan sampai kenyang.
G Malam itu mereka tidur dengan perut kosong.
G Tidak ada yang berterima kasih. Tidak ada yang tahu.
? pilih Benarkah tidak ada yang tahu?
= Allah mengetahuinya | G Betul. Lampunya padam, dan Allah tetap melihatnya.
x Benar, karena gelap dan sepi | G Tamunya saja tidak tahu. Tetapi Allah mengetahuinya.
# Kabar di pagi hari
~ pagi 4
- pelita
- mangkuk
- meja
+ rumahtanah:1 -1.6 -.7 1
+ rumahtanah:3 1.6 -.7 1
G Paginya, laki-laki itu menemui Rasulullah ﷺ. Beliau sudah tahu, karena Allah yang mengabarkannya.
G “Allah tertawa, atau takjub, karena perbuatan kalian berdua tadi malam.”
G Tertawa dan takjub-Nya Allah sesuai dengan kebesaran-Nya. Tidak sama dengan makhluk.
G Lalu turunlah ayat yang memuji orang-orang Anshar. Mereka mengutamakan orang lain atas dirinya sendiri, meskipun mereka juga memerlukan.
& KT
K Mereka tidak menulis nama. Tidak ada yang bertepuk tangan.
T Tapi ceritanya sampai kepada kita, karena Allah yang memujinya.
G Itulah buah ikhlas. Kerjakan dalam gelap, dan biarkan Allah yang mengetahuinya.`,

A6:`@ laut pagi
& KTL
# Aku sudah tawakal
+ perahukayu 1 -1.5
L Hari ini kita mengantar buku ke pulau seberang. Aku tidak menyiapkan apa-apa. Aku sudah tawakal!
T Talimu saja belum diikat. Kamu bisa hanyut.
G Seseorang pernah bertanya kepada Nabi ﷺ. Untanya diikat lalu ia bertawakal, atau dilepas lalu ia bertawakal?
G Beliau menjawab, “Ikatlah, dan bertawakallah.”
+ patok -.6 -.3
+ gulungantali -1.5 1
? antar gulungantali patok | Ikat talinya ke patok
L Jadi mengikat dulu, baru bertawakal. Aku terbalik.
# Usaha yang bisa kita kerjakan
+ peta -1.7 1.5
+ kirbat -.6 1.8
+ pelampung .5 1.8
+ buku 1.6 1.5 .8
? antar peta,kirbat,pelampung,buku perahukayu | Naikkan perlengkapannya ke perahu
T Peta, air minum, pelampung, dan bukunya. Siap.
? pilih Kapan sebaiknya berangkat?
= Tanya nelayan yang paham cuaca, lalu putuskan bersama | G Betul. Allah memerintahkan bermusyawarah. Setelah bulat tekadnya, barulah bertawakal.
x Ikuti ramalan bintang di majalah | G Bintang tidak menentukan nasib. Cuaca kita pelajari dari ahlinya, dan hasilnya kita serahkan kepada Allah.
x Lempar koin saja | T Koin tidak tahu apa-apa tentang angin. Kita tanya yang paham.
T Kata nelayan, pagi ini tenang. Siang mungkin berangin. Kita putuskan berangkat sekarang.
K Bismillah. Ya Allah, mudahkanlah perjalanan kami.
# Angin berubah
? geser perahukayu -.6 -3.6 | Berlayar ke pulau seberang
~ badai 3
% hujan 1 2
L Anginnya datang lebih cepat! Ombaknya makin tinggi.
? pilih Apa keputusan yang bertanggung jawab?
= Kembali dulu, lalu mencoba lagi saat aman | G Betul. Menjaga keselamatan juga bagian dari usaha.
x Terus maju, kan sudah tawakal | G Tawakal tidak berarti menantang bahaya. Itu melepas usaha, bukan bertawakal.
? geser perahukayu 1 -1.5 | Kembali ke pantai
# Seandainya
% hujan 0 2
~ mendung 2
L Seandainya tadi kita berangkat lebih pagi, pasti sudah sampai!
K Seandainya aku tidak lama memilih buku, pasti tidak begini.
G Rasulullah ﷺ mengajarkan, jangan berkata, andai aku lakukan ini, tentu hasilnya begini. Ucapkanlah, “Qadarullah wa ma sya’a fa‘al.”
? susun Qadarullah | wa ma sya’a | fa‘al
G Artinya, ini ketetapan Allah, dan apa yang Dia kehendaki, Dia lakukan.
? pilih Setelah mengucapkannya, apa langkah berikutnya?
= Belajar dari kejadian, lalu mencoba lagi | G Betul. Rasulullah ﷺ juga berpesan, gigihlah pada yang bermanfaat, mintalah pertolongan kepada Allah, dan jangan lemah.
x Berhenti. Kalau sudah takdir, untuk apa berusaha | G Kita tidak tahu takdir kita. Yang kita tahu, Allah memerintahkan kita berusaha.
# Berangkat lagi
~ pagi 3
T Besoknya, langit cerah. Talinya kuat, bekalnya cukup, dan kita sudah berdoa.
? geser perahukayu -.6 -3.8 | Berlayar sekali lagi
K Sampai! Alhamdulillah.
L Kalau hari ini gagal lagi pun, sekarang aku tahu harus bagaimana.
G Usaha dengan tangan, doa dengan lisan, dan hati bersandar kepada Allah.`,

N6:`@ gua sore
&
# Rencana yang rapi
G Bismillah. Ini kisah hijrah Nabi Muhammad ﷺ.
G Di Makkah, orang-orang Quraisy berencana menangkap atau membunuh beliau. Allah mengizinkan beliau pindah ke Madinah.
G Beliau pasti ditolong Allah. Apakah beliau berangkat tanpa persiapan?
? pilih Menurutmu bagaimana?
= Beliau menyiapkan semuanya dengan teliti | G Betul. Orang yang paling bertawakal adalah yang paling rapi usahanya.
x Beliau langsung berjalan tanpa rencana | G Beliau justru memberi contoh sebaliknya. Lihat persiapannya.
+ kantong -1.5 1.3
+ kirbat -.5 1.6
+ kain .6 1.6
+ pelana 0 .3
? antar kantong,kirbat,kain pelana | Siapkan perlengkapan perjalanan
G Asma, putri Abu Bakar, menyiapkan bekal. Ia mengikatnya dengan kain ikat pinggangnya sendiri.
G Abdullah bin Abu Bakar bertugas membawa kabar setiap malam. Seorang penunjuk jalan yang ahli juga disewa.
- pelana
# Gua di bukit Tsaur
~ malam 3
+ mulutgua 0 -1.2
G Pada malam hari, beliau dan Abu Bakar berjalan ke bukit Tsaur.
? jejak -1.9 1.7 -1 1.2 -.3 .9 .3 .4 0 -.4 | Ikuti jejak menuju gua
G Mereka bersembunyi di dalam gua selama tiga malam.
+ obor:1 -1.05 .9 .85
+ obor:2 1.05 .9 .85
G Para pengejar naik ke bukit. Langkah mereka makin dekat, sampai di atas gua.
# Dua orang di dalam gua
G Dari dalam gua, Abu Bakar melihat kaki-kaki mereka.
G Ia berbisik, “Wahai Rasulullah, seandainya salah seorang dari mereka melihat ke bawah kakinya, pasti ia melihat kita.”
G Beliau menenangkannya,
G “Wahai Abu Bakar, apa yang engkau yakini tentang dua orang yang pihak ketiganya adalah Allah?”
G “Janganlah engkau bersedih, sesungguhnya Allah bersama kita.”
? pilih Apa arti “Allah bersama kita” di sini?
= Allah menolong dan menjaga mereka | G Betul. Allah Maha Tinggi di atas ‘Arsy, dan pertolongan-Nya sampai kepada hamba-Nya di dalam gua.
x Mereka punya pasukan rahasia di luar gua | G Tidak ada pasukan yang terlihat. Yang menenangkan hati mereka adalah pertolongan Allah.
? ketuk obor:1 1 obor:1 | Obornya menjauh satu per satu
? ketuk obor:2 1 obor:2 | Satu lagi
- obor:1
- obor:2
G Para pengejar pergi. Mereka sangat dekat, dan tidak menemukan siapa pun.
# Menuju Madinah
~ fajar 3
G Setelah tiga malam, perjalanan dilanjutkan.
? jejak 0 -.3 .6 .5 -.2 1 .6 1.5 1.9 1.7 | Lanjutkan ke Madinah
~ pagi 3
& KT
T Bekal, kabar, penunjuk jalan, tempat sembunyi. Semuanya disiapkan.
K Tapi saat semuanya hampir ketahuan, yang membuat tenang bukan persiapannya.
G Betul. Persiapan adalah tugas kita. Tempat hati bersandar adalah Allah.
G Kalau suatu hari kamu merasa terkepung, ingat kalimat di dalam gua itu. Janganlah bersedih, sesungguhnya Allah bersama kita.`,

H6:`@ gurun malam
&
# Penjaga api
G Bismillah. Ini kisah Salman Al-Farisi radhiyallahu ‘anhu. Ia menceritakannya sendiri kepada Ibnu Abbas.
G Salman lahir di sebuah desa di Persia. Ayahnya kepala desa, dan sangat menyayanginya.
+ api 0 .4
+ kayubakar:1 -1.2 1.5
+ kayubakar:2 0 1.8
+ kayubakar:3 1.2 1.5
G Tugasnya menjaga api supaya tidak padam, karena kaumnya menyembah api.
? antar kayubakar:1,kayubakar:2,kayubakar:3 api | Tambahkan kayu supaya apinya tidak padam
G Salman mulai berpikir. Kalau api ini harus dijaga manusia supaya tidak padam, mengapa manusia menyembahnya?
G Suatu hari ia melewati orang-orang yang sedang beribadah. Ia merasa, ini lebih baik daripada menyembah api.
G Ayahnya marah dan merantai kakinya di rumah. Salman mencari jalan, lalu pergi demi mencari kebenaran.
- api
# Dari kota ke kota
~ pagi 3
+ tanda:Syam -1.5 .7
+ tanda:Mosul -.75 -.9
+ tanda:Nashibin .55 .5
+ tanda:Ammuriyah 1.25 -1.3
? jejak -2 1.6 -1.3 1.25 -.55 -.35 .7 1.05 1.35 -.7 | Ikuti perjalanannya melewati empat kota
G Syam. Mosul. Nashibin. Ammuriyah. Di setiap kota ia belajar kepada seorang guru yang saleh.
G Setiap kali gurunya wafat, ia bertanya, “Kepada siapa aku pergi sesudahmu?”
? pilih Gurunya wafat, dan ia harus pindah lagi. Apa yang membuat Salman terus berjalan?
= Ia sungguh-sungguh mencari kebenaran | G Betul. Ia menempuh ribuan kilometer hanya untuk mengenal Allah dengan benar.
x Ia ingin menjadi pedagang kaya | G Ia meninggalkan rumah yang nyaman. Yang ia cari bukan harta.
G Guru terakhirnya berkata, akan datang seorang nabi, di negeri yang banyak pohon kurmanya, di antara dua tanah berbatu hitam.
G Tandanya tiga. Ia makan hadiah. Ia tidak makan sedekah. Dan ada tanda kenabian di antara kedua bahunya.
# Dikhianati
- tanda:Syam
- tanda:Mosul
- tanda:Nashibin
- tanda:Ammuriyah
G Salman ikut rombongan menuju tanah Arab. Di tengah jalan mereka mengkhianatinya dan menjualnya sebagai budak.
G Ia dibawa ke sebuah kota.
+ palem:1 -1.6 -.8 1.3
+ palem:2 1.5 -1 1.4
+ palem:3 .1 -1.3 1.1
G Salman melihat sekelilingnya. Pohon kurma di mana-mana. Inilah negeri yang diceritakan gurunya! Madinah.
# Tiga tanda
+ alas 0 .6
+ kurma:sedekah -1.4 1.6
G Rasulullah ﷺ tiba di Madinah. Salman membawa makanan. “Ini sedekah.”
? antar kurma:sedekah alas | Berikan kurma sedekah
G Beliau menyuruh para sahabat makan. Beliau sendiri tidak makan. “Ini satu,” kata Salman dalam hati.
- kurma:sedekah
+ kurma:hadiah 1.4 1.6
G Lain hari, ia datang lagi. “Ini hadiah untukmu.”
? antar kurma:hadiah alas | Berikan kurma hadiah
G Beliau makan bersama para sahabat. “Ini dua.”
- kurma:hadiah
G Lalu Salman melihat tanda kenabian di antara kedua bahu beliau. Ia memeluk beliau dan menangis.
G Pencarian yang bertahun-tahun itu, selesai.
- alas
# Tiga ratus pohon kurma
G Tetapi Salman masih budak. Untuk bebas, ia harus menanam tiga ratus pohon kurma dan membayar emas.
G Rasulullah ﷺ berkata, “Bantulah saudara kalian.” Para sahabat mengumpulkan bibit, dan beliau menanamnya dengan tangan beliau sendiri.
+ lubang:1 -1.3 -.1
+ lubang:2 0 .1
+ lubang:3 1.3 -.1
+ bibit:1 -.65 1.9
+ bibit:2 .65 1.9
+ bibit:3 1.65 1.5
? antar bibit:1,bibit:2,bibit:3 lubang:1,lubang:2,lubang:3 | Bantu menanam bibit kurmanya
G Tidak satu pun bibit itu mati. Emasnya terbayar. Salman merdeka!
& KT
K Kalau aku jadi Salman, mungkin aku sudah menyerah di kota kedua.
T Makanya, kalau kamu punya pertanyaan tentang Allah, jangan berhenti bertanya. Cari orang yang berilmu.
G Allah berfirman, orang-orang yang berjuang mencari keridaan-Nya, akan Dia tunjukkan jalan-jalan-Nya.`
}
